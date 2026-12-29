"use client";

import * as React from "react";
import Link from "next/link";
import { format, isBefore, startOfDay } from "date-fns";
import {
  ArrowRight,
  Calendar,
  CalendarCheck2,
  CalendarPlus,
  Check,
  CheckCircle2,
  Circle,
  FileDown,
  FolderKanban,
  ImageIcon,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  User,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { ProfileSkeleton } from "@/components/profile/profile-skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  EVENT_LOCATIONS,
  EVENT_TYPES,
  type EventType,
} from "@/config/events";
import { useEventSlugMap } from "@/hooks/use-event-details";
import { getEventHref } from "@/lib/events/slug";
import { useJoinedEvents } from "@/hooks/use-joined-events";
import { useMyEvents } from "@/hooks/use-my-events";
import { authClient } from "@/lib/auth-client";
import { syncUserProfileInEventsStore } from "@/lib/services/events-store";
import { cn } from "@/lib/utils";
import {
  isValidProfilePhotoUrl,
  profileUpdateSchema,
} from "@/lib/validators/auth";
import type { AuthUser } from "@/types/auth";

type ProfileFieldKey = "name" | "photoURL" | "location" | "phone" | "bio";
type ProfileFieldErrors = Partial<Record<ProfileFieldKey, string>>;

function getInitials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "GT";
}

function SectionHeading({
  step,
  title,
  subtitle,
}: {
  step: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-deep font-heading text-xs font-bold text-brand-deep-foreground shadow-2xs dark:border dark:border-emerald-300/20">
        {step}
      </span>
      <div>
        <h2 className="font-heading text-[15px] leading-snug font-bold text-brand-deep dark:text-emerald-50">
          {title}
        </h2>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

function arraysEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((val, idx) => val === b[idx]);
}

function ProfileWorkspace({ user }: { user: AuthUser }) {
  const { refetchSession, logout } = useAuth();
  const { events: myEvents, isLoading: isMyEventsLoading } = useMyEvents(
    user.email,
  );
  const { joinedEvents, isLoading: isJoinedEventsLoading } = useJoinedEvents(
    user.email,
  );
  const slugMap = useEventSlugMap();

  const [name, setName] = React.useState(user.name);
  const [photoURL, setPhotoURL] = React.useState(user.photoURL);
  const [location, setLocation] = React.useState(user.location ?? "");
  const [phone, setPhone] = React.useState(user.phone ?? "");
  const [bio, setBio] = React.useState(user.bio ?? "");
  const [preferredCauses, setPreferredCauses] = React.useState<EventType[]>(
    user.preferredCauses ?? [],
  );
  const [errors, setErrors] = React.useState<ProfileFieldErrors>({});
  const [isSaving, setIsSaving] = React.useState(false);
  const [isExportingPdf, setIsExportingPdf] = React.useState(false);

  const isActivityLoading = isMyEventsLoading || isJoinedEventsLoading;

  const trimmedName = name.trim();
  const trimmedPhoto = photoURL.trim();
  const trimmedLocation = location.trim();
  const trimmedPhone = phone.trim();
  const trimmedBio = bio.trim();

  const previewPhotoSrc =
    trimmedPhoto && isValidProfilePhotoUrl(trimmedPhoto)
      ? trimmedPhoto
      : undefined;

  const isDirty = React.useMemo(() => {
    const savedCauses = user.preferredCauses ?? [];
    return (
      trimmedName !== user.name.trim() ||
      trimmedPhoto !== user.photoURL.trim() ||
      trimmedLocation !== (user.location ?? "").trim() ||
      trimmedPhone !== (user.phone ?? "").trim() ||
      trimmedBio !== (user.bio ?? "").trim() ||
      !arraysEqual(preferredCauses, savedCauses)
    );
  }, [
    trimmedName,
    trimmedPhoto,
    trimmedLocation,
    trimmedPhone,
    trimmedBio,
    preferredCauses,
    user,
  ]);

  const todayStart = React.useMemo(() => startOfDay(new Date()), []);

  const impactStats = React.useMemo(() => {
    const volunteersReached = myEvents.reduce(
      (sum, item) => sum + item.participantsCount,
      0,
    );
    const upcomingJoined = joinedEvents.filter(
      ({ event }) => !isBefore(startOfDay(new Date(event.eventDate)), todayStart),
    );
    return {
      hostedCount: myEvents.length,
      joinedCount: joinedEvents.length,
      volunteersReached,
      upcomingJoinedTop: upcomingJoined.slice(0, 2),
      myEventsTop: myEvents.slice(0, 2),
    };
  }, [myEvents, joinedEvents, todayStart]);

  const completenessItems = [
    { label: "Display name added", done: trimmedName.length >= 2 },
    {
      label: "Profile photo configured",
      done: Boolean(previewPhotoSrc),
    },
    { label: "Neighborhood / city set", done: trimmedLocation.length >= 2 },
    { label: "Short volunteer bio written", done: trimmedBio.length >= 12 },
    { label: "At least one cause selected", done: preferredCauses.length > 0 },
  ] as const;

  const completedCount = completenessItems.filter((item) => item.done).length;
  const completenessPercent = Math.round(
    (completedCount / completenessItems.length) * 100,
  );

  const memberSinceLabel = React.useMemo(() => {
    if (!user.joinedSince) return "Active Community Member";
    const parsed = new Date(user.joinedSince);
    if (Number.isNaN(parsed.getTime())) return "Active Community Member";
    return `Member since ${format(parsed, "MMM yyyy")}`;
  }, [user.joinedSince]);

  const clearFieldError = (field: ProfileFieldKey) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const toggleCause = (cause: EventType) => {
    setPreferredCauses((prev) =>
      prev.includes(cause)
        ? prev.filter((item) => item !== cause)
        : [...prev, cause],
    );
  };

  const handleReset = () => {
    setName(user.name);
    setPhotoURL(user.photoURL);
    setLocation(user.location ?? "");
    setPhone(user.phone ?? "");
    setBio(user.bio ?? "");
    setPreferredCauses(user.preferredCauses ?? []);
    setErrors({});
  };

  const handleDownloadPdfReport = async () => {
    if (isExportingPdf || isActivityLoading) return;
    setIsExportingPdf(true);

    try {
      const { downloadActivityReportPdf } = await import(
        "@/lib/pdf/generate-activity-report"
      );

      // Include any unsaved live form edits if valid, otherwise fall back to saved user profile.
      const reportUser: AuthUser = {
        ...user,
        name: trimmedName || user.name,
        photoURL: previewPhotoSrc ?? user.photoURL,
        location: trimmedLocation || undefined,
        phone: trimmedPhone || undefined,
        bio: trimmedBio || undefined,
        preferredCauses,
      };

      const filename = await downloadActivityReportPdf({
        user: reportUser,
        myEvents,
        joinedEvents,
        completenessPercent,
      });

      toast.add({
        title: "Activity PDF Report downloaded!",
        description: `Saved ${filename} with your complete profile and event history.`,
        type: "success",
      });
    } catch (err) {
      console.error("Failed to generate activity PDF report:", err);
      toast.add({
        title: "Could not generate PDF report",
        description:
          "Please try again in a moment. Make sure your browser allows file downloads.",
        type: "error",
      });
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    const parsed = profileUpdateSchema.safeParse({
      name,
      photoURL,
      location,
      phone,
      bio,
      preferredCauses,
    });

    if (!parsed.success) {
      const nextErrors: ProfileFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as ProfileFieldKey | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);

      const firstError =
        nextErrors.name ??
        nextErrors.photoURL ??
        nextErrors.phone ??
        nextErrors.location ??
        nextErrors.bio ??
        "Please fix the highlighted profile fields.";

      toast.add({
        title: "Please review your details",
        description: firstError,
        type: "error",
      });
      return;
    }

    setErrors({});
    setIsSaving(true);

    try {
      const { error } = await authClient.updateUser({
        name: parsed.data.name,
        image: parsed.data.photoURL || null,
        location: parsed.data.location || "",
        phone: parsed.data.phone || "",
        bio: parsed.data.bio || "",
        preferredCauses: parsed.data.preferredCauses,
      });

      if (error) {
        toast.add({
          title: "Profile update failed",
          description:
            error.message ||
            "Could not save your profile changes right now. Please try again.",
          type: "error",
        });
        return;
      }

      await refetchSession();
      syncUserProfileInEventsStore(user.email, {
        name: parsed.data.name,
        photoURL: parsed.data.photoURL,
      });

      toast.add({
        title: "Profile updated!",
        description:
          "Your display name, avatar, and community preferences have been saved.",
        type: "success",
      });
    } catch {
      toast.add({
        title: "Profile update failed",
        description:
          "Could not save your profile changes right now. Please try again.",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full bg-[#f4f9f6] pb-16 dark:bg-background">
      {/* Signature Deep Forest-Teal Member Banner */}
      <div className="relative overflow-hidden bg-brand-deep pt-10 pb-24 text-brand-deep-foreground sm:pt-12 sm:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-emerald-400/14 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/4 size-80 rounded-full bg-primary/20 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-200 backdrop-blur-xs">
                <UserCircle
                  className="size-3.5 text-emerald-300"
                  aria-hidden="true"
                />
                <span>Member Profile</span>
              </p>

              <h1 className="mt-4 font-heading text-3xl leading-[1.12] font-extrabold tracking-tight text-white sm:text-[42px]">
                My Community <span className="text-emerald-300">Profile</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-50/80 sm:text-[15.5px]">
                Keep your volunteer identity up to date, personalize your
                favorite causes, and review your live impact across drives you
                host and join.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              <Button
                type="button"
                disabled={isExportingPdf || isActivityLoading}
                onClick={handleDownloadPdfReport}
                className="h-11 cursor-pointer gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-brand-deep shadow-sm transition-all hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isExportingPdf ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin text-primary"
                      aria-hidden="true"
                    />
                    <span>Generating PDF...</span>
                  </>
                ) : (
                  <>
                    <FileDown
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                    <span>Activity PDF Report</span>
                  </>
                )}
              </Button>

              <Button
                nativeButton={false}
                render={<Link href="/create-event" />}
                className="h-11 gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
              >
                <CalendarPlus className="size-4" aria-hidden="true" />
                <span>Create Event</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={logout}
                className="h-11 cursor-pointer gap-2 rounded-xl border-white/20 bg-white/8 px-4 text-sm font-semibold text-emerald-100 backdrop-blur-xs hover:bg-white/15 hover:text-white"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping 12-Column Split Profile Studio */}
      <div className="relative z-20 mx-auto -mt-14 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left 4 Columns: Live Member Identity Card + Completeness Meter */}
          <aside
            aria-label="Live profile card and completeness"
            className="space-y-5 lg:sticky lg:top-24 lg:col-span-4"
          >
            {/* Live Identity Card */}
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_24px_55px_-16px_rgba(10,61,49,0.16)] dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.48)]">
              {/* Brand Accent Cover Strip */}
              <div className="relative h-24 w-full overflow-hidden bg-gradient-to-br from-brand-deep via-[#155243] to-primary/85">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-emerald-300/20 blur-2xl"
                />
                <div className="relative z-10 flex items-center justify-between p-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10.5px] font-semibold text-emerald-100 backdrop-blur-xs">
                    <ShieldCheck
                      className="size-3 text-emerald-300"
                      aria-hidden="true"
                    />
                    Verified Member
                  </span>

                  {isDirty && (
                    <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-semibold text-amber-100 ring-1 ring-amber-300/35">
                      Previewing edits
                    </span>
                  )}
                </div>
              </div>

              <div className="px-6 pb-6">
                {/* Overlapping Live Avatar */}
                <div className="-mt-10 flex items-end justify-between gap-3">
                  <Avatar className="size-20 bg-card ring-4 ring-card shadow-md">
                    {previewPhotoSrc ? (
                      <AvatarImage
                        src={previewPhotoSrc}
                        alt={trimmedName || "Profile avatar"}
                      />
                    ) : null}
                    <AvatarFallback className="bg-primary/15 font-heading text-xl font-extrabold text-primary">
                      {getInitials(trimmedName || user.name)}
                    </AvatarFallback>
                  </Avatar>

                  <span className="pb-1 text-[11px] font-medium text-muted-foreground">
                    {memberSinceLabel}
                  </span>
                </div>

                {/* Live Name, Email & Contact */}
                <div className="mt-4">
                  <h2 className="truncate font-heading text-xl font-extrabold tracking-tight text-brand-deep dark:text-emerald-50">
                    {trimmedName || "Community Member"}
                  </h2>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>

                  {(trimmedLocation || trimmedPhone) && (
                    <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                      {trimmedLocation && (
                        <p className="flex items-center gap-1.5">
                          <MapPin
                            className="size-3.5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <span className="truncate font-medium text-foreground/85">
                            {trimmedLocation}
                          </span>
                        </p>
                      )}
                      {trimmedPhone && (
                        <p className="flex items-center gap-1.5">
                          <Phone
                            className="size-3.5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <span className="truncate font-medium text-foreground/85">
                            {trimmedPhone}
                          </span>
                        </p>
                      )}
                    </div>
                  )}

                  {trimmedBio && (
                    <p className="mt-3.5 rounded-2xl border border-border/70 bg-muted/35 p-3.5 text-xs leading-relaxed text-muted-foreground">
                      {trimmedBio}
                    </p>
                  )}

                  {/* Selected Causes Pills */}
                  {preferredCauses.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {preferredCauses.map((cause) => (
                        <Badge
                          key={cause}
                          className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-brand-deep dark:text-emerald-200"
                        >
                          {cause}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Live Community Impact Strip */}
                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-border/75 pt-5">
                  <div className="rounded-2xl border border-border/75 bg-muted/40 p-2.5 text-center">
                    <p className="font-heading text-lg leading-none font-extrabold text-brand-deep dark:text-emerald-50">
                      {impactStats.hostedCount}
                    </p>
                    <p className="mt-1 text-[10.5px] font-medium text-muted-foreground">
                      Hosted
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border/75 bg-muted/40 p-2.5 text-center">
                    <p className="font-heading text-lg leading-none font-extrabold text-brand-deep dark:text-emerald-50">
                      {impactStats.joinedCount}
                    </p>
                    <p className="mt-1 text-[10.5px] font-medium text-muted-foreground">
                      Joined
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border/75 bg-muted/40 p-2.5 text-center">
                    <p className="font-heading text-lg leading-none font-extrabold text-brand-deep dark:text-emerald-50">
                      {impactStats.volunteersReached}
                    </p>
                    <p className="mt-1 text-[10.5px] font-medium text-muted-foreground">
                      Reached
                    </p>
                  </div>
                </div>

                {/* Workspace Quick Links */}
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href="/joined-events" />}
                    className="h-9.5 gap-1.5 rounded-xl border-primary/25 bg-accent/40 text-xs font-semibold text-brand-deep hover:border-brand-deep/40 hover:bg-accent hover:text-primary dark:text-emerald-100"
                  >
                    <CalendarCheck2 className="size-3.5" aria-hidden="true" />
                    <span>Joined</span>
                  </Button>

                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href="/manage-events" />}
                    className="h-9.5 gap-1.5 rounded-xl border-primary/25 bg-accent/40 text-xs font-semibold text-brand-deep hover:border-brand-deep/40 hover:bg-accent hover:text-primary dark:text-emerald-100"
                  >
                    <FolderKanban className="size-3.5" aria-hidden="true" />
                    <span>Manage</span>
                  </Button>
                </div>
              </div>
            </div>

            {/* Profile Completeness Meter Card */}
            <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-[0_14px_35px_-16px_rgba(10,61,49,0.12)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-primary/12 text-primary">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-sm font-bold text-brand-deep dark:text-emerald-50">
                    Profile Completeness
                  </h3>
                </div>
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-brand-deep dark:text-emerald-200">
                  {completenessPercent}%
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-brand-deep transition-all duration-300 dark:bg-primary"
                  style={{ width: `${completenessPercent}%` }}
                />
              </div>

              <ul className="mt-4 space-y-2">
                {completenessItems.map((item) => (
                  <li
                    key={item.label}
                    className={cn(
                      "flex items-center gap-2 text-xs font-medium transition-colors",
                      item.done ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {item.done ? (
                      <CheckCircle2
                        className="size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="size-4 shrink-0 opacity-45"
                        aria-hidden="true"
                      />
                    )}
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Right 8 Columns: Structured Profile Edit Form + Activity Snapshot */}
          <div className="space-y-6 lg:col-span-8">
            {/* Edit Profile Details Card */}
            <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_24px_55px_-16px_rgba(10,61,49,0.14)] sm:p-8 dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.45)]">
              <form onSubmit={handleSubmit} noValidate className="space-y-7">
                {/* Step 01: Personal Identity */}
                <div className="space-y-4">
                  <SectionHeading
                    step="01"
                    title="Personal Identity"
                    subtitle="Your display name and avatar appear on drives you organize and volunteer rosters."
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="profile-name"
                        className="text-[13px] font-semibold text-foreground"
                      >
                        Full Name <span className="text-destructive">*</span>
                      </Label>
                      <div className="relative">
                        <User
                          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <Input
                          id="profile-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          placeholder="e.g. Ibrahim Khalil"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            clearFieldError("name");
                          }}
                          disabled={isSaving}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={
                            errors.name ? "profile-name-error" : undefined
                          }
                          className="h-11 rounded-xl border-input bg-background pr-3.5 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25 dark:focus-visible:border-primary"
                        />
                      </div>
                      {errors.name && (
                        <p
                          id="profile-name-error"
                          role="alert"
                          className="text-xs font-medium text-destructive"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>

                    {/* Email Address (Read-only account identity) */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Label
                          htmlFor="profile-email"
                          className="text-[13px] font-semibold text-foreground"
                        >
                          Email Address
                        </Label>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                          <Lock className="size-3" aria-hidden="true" />
                          Account ID
                        </span>
                      </div>
                      <div className="relative">
                        <Mail
                          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <Input
                          id="profile-email"
                          type="email"
                          value={user.email}
                          readOnly
                          disabled
                          className="h-11 rounded-xl border-input bg-muted/50 pr-3.5 pl-10 text-sm text-muted-foreground"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Profile Photo URL */}
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="profile-photo-url"
                      className="text-[13px] font-semibold text-foreground"
                    >
                      Profile Photo URL
                    </Label>
                    <div className="relative">
                      <ImageIcon
                        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <Input
                        id="profile-photo-url"
                        name="photoURL"
                        type="url"
                        autoComplete="photo"
                        placeholder="https://example.com/your-avatar.jpg (leave blank to use initials)"
                        value={photoURL}
                        onChange={(e) => {
                          setPhotoURL(e.target.value);
                          clearFieldError("photoURL");
                        }}
                        disabled={isSaving}
                        aria-invalid={Boolean(errors.photoURL)}
                        aria-describedby={
                          errors.photoURL
                            ? "profile-photo-error"
                            : "profile-photo-hint"
                        }
                        className="h-11 rounded-xl border-input bg-background pr-10 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25 dark:focus-visible:border-primary"
                      />
                      {photoURL && (
                        <button
                          type="button"
                          onClick={() => {
                            setPhotoURL("");
                            clearFieldError("photoURL");
                          }}
                          disabled={isSaving}
                          aria-label="Clear photo URL"
                          className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
                        >
                          <X className="size-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    {errors.photoURL ? (
                      <p
                        id="profile-photo-error"
                        role="alert"
                        className="text-xs font-medium text-destructive"
                      >
                        {errors.photoURL}
                      </p>
                    ) : (
                      <p
                        id="profile-photo-hint"
                        className="text-[11.5px] text-muted-foreground"
                      >
                        Paste any public image URL (or leave empty to show your
                        initials badge). Preview updates live on the left.
                      </p>
                    )}
                  </div>
                </div>

                <div className="h-px bg-border/75" aria-hidden="true" />

                {/* Step 02: Local Area, Contact & Bio */}
                <div className="space-y-4">
                  <SectionHeading
                    step="02"
                    title="Community Location & Bio"
                    subtitle="Share your neighborhood and a short note about what motivates you to serve."
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Neighborhood / City */}
                    <div className="space-y-2">
                      <Label
                        htmlFor="profile-location"
                        className="text-[13px] font-semibold text-foreground"
                      >
                        Neighborhood / City
                      </Label>
                      <div className="relative">
                        <MapPin
                          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <Input
                          id="profile-location"
                          name="location"
                          type="text"
                          placeholder="e.g. Dhanmondi, Dhaka"
                          value={location}
                          onChange={(e) => {
                            setLocation(e.target.value);
                            clearFieldError("location");
                          }}
                          disabled={isSaving}
                          aria-invalid={Boolean(errors.location)}
                          className="h-11 rounded-xl border-input bg-background pr-3.5 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25 dark:focus-visible:border-primary"
                        />
                      </div>
                      {errors.location && (
                        <p
                          role="alert"
                          className="text-xs font-medium text-destructive"
                        >
                          {errors.location}
                        </p>
                      )}
                    </div>

                    {/* Phone Number */}
                    <div className="space-y-2">
                      <Label
                        htmlFor="profile-phone"
                        className="text-[13px] font-semibold text-foreground"
                      >
                        Contact Phone (Optional)
                      </Label>
                      <div className="relative">
                        <Phone
                          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <Input
                          id="profile-phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          placeholder="e.g. +880 1711-000000"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            clearFieldError("phone");
                          }}
                          disabled={isSaving}
                          aria-invalid={Boolean(errors.phone)}
                          className="h-11 rounded-xl border-input bg-background pr-3.5 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25 dark:focus-visible:border-primary"
                        />
                      </div>
                      {errors.phone && (
                        <p
                          role="alert"
                          className="text-xs font-medium text-destructive"
                        >
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quick Area Chips */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[11.5px] font-medium text-muted-foreground">
                      Quick areas:
                    </span>
                    {EVENT_LOCATIONS.map((area) => {
                      const active = trimmedLocation === area;
                      return (
                        <button
                          key={area}
                          type="button"
                          disabled={isSaving}
                          onClick={() => {
                            setLocation(area);
                            clearFieldError("location");
                          }}
                          className={cn(
                            "cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                            active
                              ? "border-brand-deep bg-brand-deep text-brand-deep-foreground"
                              : "border-border/80 bg-muted/45 text-muted-foreground hover:border-brand-deep/40 hover:text-brand-deep dark:hover:text-emerald-200",
                          )}
                        >
                          {area}
                        </button>
                      );
                    })}
                  </div>

                  {/* Bio */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label
                        htmlFor="profile-bio"
                        className="text-[13px] font-semibold text-foreground"
                      >
                        Volunteer Bio
                      </Label>
                      <span className="text-[11.5px] text-muted-foreground">
                        {trimmedBio.length} / 320
                      </span>
                    </div>
                    <Textarea
                      id="profile-bio"
                      name="bio"
                      rows={3}
                      placeholder="Tell neighbors which causes you care about or how you enjoy helping during community drives..."
                      value={bio}
                      onChange={(e) => {
                        setBio(e.target.value);
                        clearFieldError("bio");
                      }}
                      disabled={isSaving}
                      aria-invalid={Boolean(errors.bio)}
                      className="min-h-[96px] resize-y rounded-xl border-input bg-background px-3.5 py-3 text-sm leading-relaxed shadow-2xs transition-colors focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25 dark:focus-visible:border-primary"
                    />
                    {errors.bio && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-destructive"
                      >
                        {errors.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="h-px bg-border/75" aria-hidden="true" />

                {/* Step 03: Preferred Causes */}
                <div className="space-y-4">
                  <SectionHeading
                    step="03"
                    title="Preferred Community Causes"
                    subtitle="Select the social initiatives you care most about."
                  />

                  <div
                    role="group"
                    aria-label="Choose preferred community causes"
                    className="flex flex-wrap gap-2"
                  >
                    {EVENT_TYPES.map((cause) => {
                      const selected = preferredCauses.includes(cause);
                      return (
                        <button
                          key={cause}
                          type="button"
                          disabled={isSaving}
                          aria-pressed={selected}
                          onClick={() => toggleCause(cause)}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all",
                            selected
                              ? "border-brand-deep bg-brand-deep text-brand-deep-foreground shadow-xs"
                              : "border-border/80 bg-muted/40 text-foreground/80 hover:border-brand-deep/40 hover:text-brand-deep dark:hover:text-emerald-200",
                          )}
                        >
                          {selected && (
                            <Check className="size-3.5" aria-hidden="true" />
                          )}
                          <span>{cause}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Form Actions Footer */}
                <div className="flex flex-col-reverse gap-3 border-t border-border/75 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={isSaving || !isDirty}
                    onClick={handleReset}
                    className="h-11 cursor-pointer gap-2 rounded-xl px-4 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground disabled:cursor-not-allowed"
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Reset Changes
                  </Button>

                  <Button
                    type="submit"
                    disabled={isSaving || !isDirty}
                    className="h-12 flex-1 cursor-pointer gap-2 rounded-xl border border-white/10 bg-brand-deep px-7 text-sm font-semibold text-brand-deep-foreground shadow-md transition-all hover:bg-brand-deep/90 focus-visible:ring-brand-deep/40 disabled:cursor-not-allowed sm:flex-initial dark:border-emerald-300/25 dark:hover:bg-brand-deep/80"
                  >
                    {isSaving ? (
                      <>
                        <Loader2
                          className="size-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Saving profile...</span>
                      </>
                    ) : (
                      <>
                        <Save className="size-4" aria-hidden="true" />
                        <span>Save Profile Changes</span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>

            {/* Live Community Activity Snapshot */}
            <section
              aria-label="Your community activity overview"
              className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_14px_35px_-16px_rgba(10,61,49,0.12)] sm:p-8 dark:shadow-[0_14px_35px_-16px_rgba(0,0,0,0.4)]"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-lg font-extrabold tracking-tight text-brand-deep dark:text-emerald-50">
                    Community Activity Snapshot
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Quick view of your upcoming joined drives and hosted events
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Upcoming Joined Drives */}
                <div className="flex flex-col rounded-2xl border border-border/75 bg-muted/30 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand-deep dark:text-emerald-50">
                      <CalendarCheck2
                        className="size-4 text-primary"
                        aria-hidden="true"
                      />
                      Upcoming Joined
                    </span>
                    <Link
                      href="/joined-events"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <span>View all</span>
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </Link>
                  </div>

                  {impactStats.upcomingJoinedTop.length === 0 ? (
                    <div className="mt-4 flex flex-1 flex-col justify-between gap-3 text-xs text-muted-foreground">
                      <p>You haven&apos;t joined any upcoming drives yet.</p>
                      <Link
                        href="/upcoming-events"
                        className="inline-flex w-fit items-center gap-1 font-semibold text-brand-deep hover:text-primary dark:text-emerald-200"
                      >
                        <span>Explore Upcoming Events</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  ) : (
                    <ul className="mt-3.5 space-y-2.5">
                      {impactStats.upcomingJoinedTop.map(({ event, record }) => (
                        <li key={record.id}>
                          <Link
                            href={getEventHref(event, slugMap)}
                            className="group block rounded-xl border border-border/70 bg-card p-3 transition-colors hover:border-primary/40 hover:bg-accent/35"
                          >
                            <p className="line-clamp-1 font-heading text-xs font-bold text-brand-deep group-hover:text-primary dark:text-emerald-50">
                              {event.title}
                            </p>
                            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <Calendar
                                  className="size-3 text-primary"
                                  aria-hidden="true"
                                />
                                {format(
                                  new Date(event.eventDate),
                                  "dd MMM yyyy",
                                )}
                              </span>
                              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                                {record.role}
                              </span>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Drives You Organize */}
                <div className="flex flex-col rounded-2xl border border-border/75 bg-muted/30 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand-deep dark:text-emerald-50">
                      <FolderKanban
                        className="size-4 text-primary"
                        aria-hidden="true"
                      />
                      Your Hosted Drives
                    </span>
                    <Link
                      href="/manage-events"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <span>Manage all</span>
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </Link>
                  </div>

                  {impactStats.myEventsTop.length === 0 ? (
                    <div className="mt-4 flex flex-1 flex-col justify-between gap-3 text-xs text-muted-foreground">
                      <p>You haven&apos;t published a community drive yet.</p>
                      <Link
                        href="/create-event"
                        className="inline-flex w-fit items-center gap-1 font-semibold text-brand-deep hover:text-primary dark:text-emerald-200"
                      >
                        <span>Host Your First Drive</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  ) : (
                    <ul className="mt-3.5 space-y-2.5">
                      {impactStats.myEventsTop.map((event) => (
                        <li key={event.id}>
                          <Link
                            href={getEventHref(event, slugMap)}
                            className="group block rounded-xl border border-border/70 bg-card p-3 transition-colors hover:border-primary/40 hover:bg-accent/35"
                          >
                            <p className="line-clamp-1 font-heading text-xs font-bold text-brand-deep group-hover:text-primary dark:text-emerald-50">
                              {event.title}
                            </p>
                            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <Calendar
                                  className="size-3 text-primary"
                                  aria-hidden="true"
                                />
                                {format(
                                  new Date(event.eventDate),
                                  "dd MMM yyyy",
                                )}
                              </span>
                              <span className="inline-flex items-center gap-1 font-medium text-foreground/80">
                                <Users
                                  className="size-3 text-primary"
                                  aria-hidden="true"
                                />
                                {event.participantsCount}
                              </span>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileWorkspaceHost() {
  const { user } = useAuth();
  if (!user) return <ProfileSkeleton />;
  // Keyed by email so switching accounts always resets form state cleanly.
  return <ProfileWorkspace key={user.email} user={user} />;
}

export function ProfileView() {
  return (
    <ProtectedRoute
      fallback={<ProfileSkeleton />}
      redirectMessage="Please sign in to view and update your profile."
    >
      <ProfileWorkspaceHost />
    </ProtectedRoute>
  );
}
