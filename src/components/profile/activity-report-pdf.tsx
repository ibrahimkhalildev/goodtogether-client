import {
  Document,
  Image as PdfImage,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { format, isBefore, startOfDay } from "date-fns";
import { EVENT_TYPES, type EventType } from "@/config/events";
import type { AuthUser } from "@/types/auth";
import type {
  CommunityEvent,
  JoinedEventItem,
  JoinParticipationRole,
} from "@/types/event";

export interface ActivityReportPdfProps {
  user: AuthUser;
  myEvents: readonly CommunityEvent[];
  joinedEvents: readonly JoinedEventItem[];
  completenessPercent: number;
  generatedAtIso: string;
  logoDataUrl: string | null;
  avatarDataUrl: string | null;
}

const COLORS = {
  brandDeep: "#0A3D31",
  brandDeepSoft: "#135243",
  primary: "#108A5D",
  emeraldBright: "#34D399",
  mintSurface: "#EAF6F1",
  mintBorder: "#C9E3D7",
  canvasTint: "#F5FAF7",
  white: "#FFFFFF",
  ink: "#132922",
  inkSecondary: "#37524A",
  muted: "#5D736B",
  border: "#DDEAE4",
  rowAlt: "#F8FCFA",
  upcomingBg: "#DCFCE7",
  upcomingText: "#065F46",
  completedBg: "#EBF1EE",
  completedText: "#475569",
  roleBg: "#E0F2FE",
  roleText: "#075985",
} as const;

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9,
    color: COLORS.ink,
    backgroundColor: COLORS.white,
    paddingTop: 28,
    paddingBottom: 52,
    paddingHorizontal: 32,
  },

  /* Running top stripe on continuation pages */
  runningTopBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: COLORS.brandDeep,
  },

  /* Executive Masthead Banner */
  masthead: {
    backgroundColor: COLORS.brandDeep,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    padding: 3,
    marginRight: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  logoImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    objectFit: "contain",
  },
  brandTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 16,
    color: COLORS.white,
    letterSpacing: 0.2,
  },
  brandAccent: {
    color: COLORS.emeraldBright,
  },
  brandTagline: {
    fontSize: 8,
    color: "#B7E4D3",
    marginTop: 2,
  },
  mastheadRight: {
    alignItems: "flex-end",
  },
  reportTypeBadge: {
    backgroundColor: COLORS.brandDeepSoft,
    borderWidth: 1,
    borderColor: "#2C7A64",
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 8,
    marginBottom: 5,
  },
  reportTypeBadgeText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.5,
    color: COLORS.emeraldBright,
    letterSpacing: 0.9,
  },
  mastheadMeta: {
    fontSize: 7.5,
    color: "#D1EFE3",
    marginTop: 1.5,
  },

  /* Section Headings */
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  sectionStepBadge: {
    backgroundColor: COLORS.brandDeep,
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 5,
    marginRight: 7,
  },
  sectionStepText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.5,
    color: COLORS.emeraldBright,
  },
  sectionTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: COLORS.brandDeep,
  },
  sectionCountPill: {
    backgroundColor: COLORS.mintSurface,
    borderRadius: 10,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  sectionCountText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.5,
    color: COLORS.brandDeep,
  },

  /* Member Identity Card */
  profileCard: {
    backgroundColor: COLORS.canvasTint,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    borderRadius: 10,
    padding: 13,
  },
  profileTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  profileIdentityCol: {
    flexDirection: "row",
    alignItems: "center",
    width: "49%",
    paddingRight: 10,
  },
  avatarWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.brandDeep,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
    overflow: "hidden",
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    objectFit: "cover",
  },
  avatarInitials: {
    fontFamily: "Helvetica-Bold",
    fontSize: 16,
    color: COLORS.white,
  },
  identityTextCol: {
    flex: 1,
  },
  memberName: {
    fontFamily: "Helvetica-Bold",
    fontSize: 13,
    color: COLORS.brandDeep,
  },
  memberEmail: {
    fontSize: 8.5,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  memberSubMeta: {
    fontSize: 7.5,
    color: COLORS.muted,
    marginTop: 3,
  },
  verifiedPill: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.upcomingBg,
    borderRadius: 8,
    paddingVertical: 1.5,
    paddingHorizontal: 6,
    marginTop: 4,
  },
  verifiedPillText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 6.8,
    color: COLORS.upcomingText,
    letterSpacing: 0.4,
  },

  profileMetaGrid: {
    width: "51%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  metaBox: {
    width: "48.5%",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 7,
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  metaLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 6.8,
    color: COLORS.muted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  metaValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8.5,
    color: COLORS.ink,
    marginTop: 2,
  },
  miniBarTrack: {
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    marginTop: 4,
    overflow: "hidden",
  },
  miniBarFill: {
    height: 4,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },

  bioBox: {
    marginTop: 8,
    backgroundColor: COLORS.white,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderTopColor: COLORS.border,
    borderRightColor: COLORS.border,
    borderBottomColor: COLORS.border,
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 9,
  },
  bioLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    color: COLORS.primary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  bioText: {
    fontSize: 8.2,
    color: COLORS.inkSecondary,
    lineHeight: 1.4,
  },

  causesWrap: {
    marginTop: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  causesLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.5,
    color: COLORS.muted,
    marginRight: 6,
  },
  causeChip: {
    backgroundColor: COLORS.mintSurface,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    borderRadius: 8,
    paddingVertical: 2,
    paddingHorizontal: 7,
    marginRight: 4,
    marginBottom: 3,
  },
  causeChipText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.2,
    color: COLORS.brandDeep,
  },

  /* 4-Card KPI Impact Strip */
  kpiRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  kpiCardFeatured: {
    width: "23.8%",
    backgroundColor: COLORS.brandDeep,
    borderRadius: 9,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  kpiCard: {
    width: "23.8%",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    borderTopWidth: 3,
    borderTopColor: COLORS.primary,
    borderRadius: 9,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  kpiValueFeatured: {
    fontFamily: "Helvetica-Bold",
    fontSize: 18,
    color: COLORS.white,
  },
  kpiValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 18,
    color: COLORS.brandDeep,
  },
  kpiLabelFeatured: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    color: COLORS.emeraldBright,
    marginTop: 3,
  },
  kpiLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    color: COLORS.ink,
    marginTop: 3,
  },
  kpiSubFeatured: {
    fontSize: 7,
    color: "#B9E3D4",
    marginTop: 2,
  },
  kpiSub: {
    fontSize: 7,
    color: COLORS.muted,
    marginTop: 2,
  },

  /* 2-Column Analytics Breakdown */
  analyticsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  analyticsCard: {
    width: "48.8%",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    padding: 10,
  },
  analyticsTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    color: COLORS.brandDeep,
    marginBottom: 7,
  },
  barItem: {
    marginBottom: 5.5,
  },
  barLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  barLabel: {
    fontSize: 7.8,
    color: COLORS.inkSecondary,
  },
  barCount: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.6,
    color: COLORS.brandDeep,
  },
  barTrack: {
    height: 5,
    backgroundColor: COLORS.mintSurface,
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: 5,
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  summaryLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF3F0",
  },
  summaryLineLast: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 5,
  },
  summaryKey: {
    fontSize: 7.8,
    color: COLORS.muted,
  },
  summaryVal: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.8,
    color: COLORS.ink,
  },
  nextDriveBanner: {
    marginTop: 7,
    backgroundColor: COLORS.mintSurface,
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 7,
  },
  nextDriveLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 6.8,
    color: COLORS.primary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  nextDriveTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.8,
    color: COLORS.brandDeep,
    marginTop: 1.5,
  },

  /* Data Tables */
  table: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: COLORS.brandDeep,
    paddingVertical: 6.5,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  thText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.4,
    color: COLORS.white,
    letterSpacing: 0.3,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: "flex-start",
    backgroundColor: COLORS.white,
  },
  tableRowAlt: {
    backgroundColor: COLORS.rowAlt,
  },
  colIndex: { width: "6%" },
  colMain: { width: "41%", paddingRight: 8 },
  colCause: { width: "15%", paddingRight: 6 },
  colDate: { width: "18%", paddingRight: 6 },
  colMeta: { width: "20%" },

  cellIndex: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.8,
    color: COLORS.muted,
    paddingTop: 1,
  },
  cellTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8.5,
    color: COLORS.ink,
    lineHeight: 1.3,
  },
  cellSub: {
    fontSize: 7.3,
    color: COLORS.muted,
    marginTop: 2,
    lineHeight: 1.3,
  },
  badgeCause: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.mintSurface,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  badgeCauseText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    color: COLORS.brandDeep,
  },
  badgeUpcoming: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.upcomingBg,
    borderRadius: 6,
    paddingVertical: 1.5,
    paddingHorizontal: 5,
    marginTop: 3,
  },
  badgeUpcomingText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 6.8,
    color: COLORS.upcomingText,
  },
  badgeCompleted: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.completedBg,
    borderRadius: 6,
    paddingVertical: 1.5,
    paddingHorizontal: 5,
    marginTop: 3,
  },
  badgeCompletedText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 6.8,
    color: COLORS.completedText,
  },
  badgeRole: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.roleBg,
    borderRadius: 6,
    paddingVertical: 1.5,
    paddingHorizontal: 5,
  },
  badgeRoleText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 6.8,
    color: COLORS.roleText,
  },

  emptyBox: {
    backgroundColor: COLORS.canvasTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  emptyTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8.5,
    color: COLORS.brandDeep,
  },
  emptyDesc: {
    fontSize: 7.6,
    color: COLORS.muted,
    marginTop: 2,
  },

  /* Verification Attestation Box */
  attestationBox: {
    marginTop: 16,
    backgroundColor: COLORS.mintSurface,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    borderRadius: 9,
    paddingVertical: 10,
    paddingHorizontal: 13,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  attestationTextCol: {
    width: "75%",
    paddingRight: 10,
  },
  attestationTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8.5,
    color: COLORS.brandDeep,
  },
  attestationBody: {
    fontSize: 7.4,
    color: COLORS.inkSecondary,
    marginTop: 2,
    lineHeight: 1.4,
  },
  attestationSeal: {
    width: "25%",
    backgroundColor: COLORS.brandDeep,
    borderRadius: 7,
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  attestationSealTop: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.5,
    color: COLORS.emeraldBright,
    letterSpacing: 0.5,
  },
  attestationSealSub: {
    fontSize: 6.8,
    color: "#D1EFE3",
    marginTop: 2,
  },

  /* Fixed Page Footer */
  footer: {
    position: "absolute",
    bottom: 18,
    left: 32,
    right: 32,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 7,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerLeft: {
    fontSize: 7.2,
    color: COLORS.muted,
  },
  footerRight: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.4,
    color: COLORS.brandDeep,
  },
});

function getInitials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "GT";
}

function safeFormatDate(value?: string, pattern = "dd MMM yyyy"): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return format(parsed, pattern);
}

function truncateText(value: string, maxLength: number): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}...`;
}

function formatReferenceId(userId: string): string {
  const cleaned = userId.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return `GT-${cleaned.slice(0, 8) || "MEMBER"}`;
}

export function buildActivityReportDocument({
  user,
  myEvents,
  joinedEvents,
  completenessPercent,
  generatedAtIso,
  logoDataUrl,
  avatarDataUrl,
}: ActivityReportPdfProps) {
  "use no memo";
  const generatedDate = new Date(generatedAtIso);
  const todayStart = startOfDay(generatedDate);

  const sortedJoined = [...joinedEvents].sort(
    (a, b) =>
      new Date(a.event.eventDate).getTime() -
      new Date(b.event.eventDate).getTime(),
  );
  const sortedHosted = [...myEvents].sort(
    (a, b) =>
      new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
  );

  const isPastEvent = (isoDate: string) => {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return false;
    return isBefore(startOfDay(parsed), todayStart);
  };

  const upcomingJoinedCount = sortedJoined.filter(
    ({ event }) => !isPastEvent(event.eventDate),
  ).length;
  const completedJoinedCount = sortedJoined.length - upcomingJoinedCount;

  const upcomingHostedCount = sortedHosted.filter(
    (ev) => !isPastEvent(ev.eventDate),
  ).length;
  const completedHostedCount = sortedHosted.length - upcomingHostedCount;

  const totalVolunteersReached = sortedHosted.reduce(
    (sum, ev) => sum + ev.participantsCount,
    0,
  );
  const totalEngagements = sortedHosted.length + sortedJoined.length;

  // Cause distribution across both hosted & joined drives
  const causeStats = EVENT_TYPES.map((type: EventType) => {
    const hosted = sortedHosted.filter((ev) => ev.eventType === type).length;
    const joined = sortedJoined.filter(
      ({ event }) => event.eventType === type,
    ).length;
    return { type, hosted, joined, total: hosted + joined };
  }).filter((item) => item.total > 0);

  const maxCauseTotal = Math.max(1, ...causeStats.map((item) => item.total));

  // Role distribution across joined drives
  const roleCounts: Record<JoinParticipationRole, number> = {
    Volunteer: 0,
    Donor: 0,
    Support: 0,
  };
  for (const { record } of sortedJoined) {
    roleCounts[record.role] = (roleCounts[record.role] ?? 0) + 1;
  }

  const nextUpcomingJoined = sortedJoined.find(
    ({ event }) => !isPastEvent(event.eventDate),
  );
  const nextUpcomingHosted = sortedHosted.find(
    (ev) => !isPastEvent(ev.eventDate),
  );
  const nextDriveSummary = (() => {
    if (nextUpcomingJoined && nextUpcomingHosted) {
      const joinedMs = new Date(nextUpcomingJoined.event.eventDate).getTime();
      const hostedMs = new Date(nextUpcomingHosted.eventDate).getTime();
      return joinedMs <= hostedMs
        ? {
            title: nextUpcomingJoined.event.title,
            date: safeFormatDate(nextUpcomingJoined.event.eventDate),
            tag: `Joined as ${nextUpcomingJoined.record.role}`,
          }
        : {
            title: nextUpcomingHosted.title,
            date: safeFormatDate(nextUpcomingHosted.eventDate),
            tag: "Hosting",
          };
    }
    if (nextUpcomingJoined) {
      return {
        title: nextUpcomingJoined.event.title,
        date: safeFormatDate(nextUpcomingJoined.event.eventDate),
        tag: `Joined as ${nextUpcomingJoined.record.role}`,
      };
    }
    if (nextUpcomingHosted) {
      return {
        title: nextUpcomingHosted.title,
        date: safeFormatDate(nextUpcomingHosted.eventDate),
        tag: "Hosting",
      };
    }
    return null;
  })();

  const generatedLabel = format(generatedDate, "dd MMM yyyy, hh:mm a");
  const memberSinceLabel = user.joinedSince
    ? safeFormatDate(user.joinedSince, "dd MMM yyyy")
    : "Active Member";
  const preferredCauses = user.preferredCauses ?? [];

  return (
    <Document
      title={`GoodTogether Activity Report - ${user.name}`}
      author="GoodTogether Community Platform"
      subject="Verified Member Community Impact & Event Activity Report"
      keywords="GoodTogether, community service, volunteer report, social development"
    >
      <Page size="A4" style={styles.page}>
        {/* Subtle Brand Top Accent Stripe on All Pages */}
        <View style={styles.runningTopBar} fixed />

        {/* Executive Masthead */}
        <View style={styles.masthead}>
          <View style={styles.brandRow}>
            {logoDataUrl ? (
              <View style={styles.logoCircle}>
                <PdfImage src={logoDataUrl} style={styles.logoImage} />
              </View>
            ) : null}
            <View>
              <Text style={styles.brandTitle}>
                Good<Text style={styles.brandAccent}>Together</Text>
              </Text>
              <Text style={styles.brandTagline}>
                Together We Care, Together We Change
              </Text>
            </View>
          </View>

          <View style={styles.mastheadRight}>
            <View style={styles.reportTypeBadge}>
              <Text style={styles.reportTypeBadgeText}>
                MEMBER ACTIVITY REPORT
              </Text>
            </View>
            <Text style={styles.mastheadMeta}>Generated: {generatedLabel}</Text>
            <Text style={styles.mastheadMeta}>
              Ref ID: {formatReferenceId(user.id)}
            </Text>
          </View>
        </View>

        {/* Section 01: Member Profile Dossier */}
        <View style={styles.profileCard}>
          <View style={styles.profileTopRow}>
            <View style={styles.profileIdentityCol}>
              <View style={styles.avatarWrapper}>
                {avatarDataUrl ? (
                  <PdfImage src={avatarDataUrl} style={styles.avatarImage} />
                ) : (
                  <Text style={styles.avatarInitials}>
                    {getInitials(user.name)}
                  </Text>
                )}
              </View>

              <View style={styles.identityTextCol}>
                <Text style={styles.memberName}>
                  {user.name || "Community Member"}
                </Text>
                <Text style={styles.memberEmail}>{user.email}</Text>
                <Text style={styles.memberSubMeta}>
                  Member since: {memberSinceLabel}
                </Text>
                <View style={styles.verifiedPill}>
                  <Text style={styles.verifiedPillText}>
                    VERIFIED GOODTOGETHER MEMBER
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.profileMetaGrid}>
              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>Neighborhood / City</Text>
                <Text style={styles.metaValue}>
                  {user.location?.trim() || "Not provided"}
                </Text>
              </View>

              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>Contact Phone</Text>
                <Text style={styles.metaValue}>
                  {user.phone?.trim() || "Not provided"}
                </Text>
              </View>

              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>Profile Completeness</Text>
                <Text style={styles.metaValue}>{completenessPercent}%</Text>
                <View style={styles.miniBarTrack}>
                  <View
                    style={[
                      styles.miniBarFill,
                      {
                        width: `${Math.max(0, Math.min(100, completenessPercent))}%`,
                      },
                    ]}
                  />
                </View>
              </View>

              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>Total Drives Active</Text>
                <Text style={styles.metaValue}>
                  {totalEngagements}{" "}
                  {totalEngagements === 1 ? "Drive" : "Drives"}
                </Text>
              </View>
            </View>
          </View>

          {user.bio?.trim() ? (
            <View style={styles.bioBox}>
              <Text style={styles.bioLabel}>Volunteer Bio</Text>
              <Text style={styles.bioText}>{user.bio.trim()}</Text>
            </View>
          ) : null}

          <View style={styles.causesWrap}>
            <Text style={styles.causesLabel}>Preferred Causes:</Text>
            {preferredCauses.length > 0 ? (
              preferredCauses.map((cause) => (
                <View key={cause} style={styles.causeChip}>
                  <Text style={styles.causeChipText}>{cause}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.memberSubMeta}>
                Open to all community causes
              </Text>
            )}
          </View>
        </View>

        {/* 4-Card KPI Impact Strip */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCardFeatured}>
            <Text style={styles.kpiValueFeatured}>{sortedJoined.length}</Text>
            <Text style={styles.kpiLabelFeatured}>Events Participated</Text>
            <Text style={styles.kpiSubFeatured}>
              {upcomingJoinedCount} upcoming • {completedJoinedCount} completed
            </Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiValue}>{sortedHosted.length}</Text>
            <Text style={styles.kpiLabel}>Events Hosted</Text>
            <Text style={styles.kpiSub}>
              {upcomingHostedCount} upcoming • {completedHostedCount} completed
            </Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiValue}>{totalVolunteersReached}</Text>
            <Text style={styles.kpiLabel}>Volunteers Reached</Text>
            <Text style={styles.kpiSub}>Across hosted drives</Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiValue}>
              {causeStats.length} / {EVENT_TYPES.length}
            </Text>
            <Text style={styles.kpiLabel}>Causes Engaged</Text>
            <Text style={styles.kpiSub}>Active service categories</Text>
          </View>
        </View>

        {/* 2-Column Analytics Breakdown */}
        <View style={styles.analyticsRow} wrap={false}>
          <View style={styles.analyticsCard}>
            <Text style={styles.analyticsTitle}>
              Engagement by Social Cause
            </Text>
            {causeStats.length > 0 ? (
              causeStats.map((item) => {
                const widthPercent = Math.max(
                  10,
                  Math.round((item.total / maxCauseTotal) * 100),
                );
                return (
                  <View key={item.type} style={styles.barItem}>
                    <View style={styles.barLabelRow}>
                      <Text style={styles.barLabel}>{item.type}</Text>
                      <Text style={styles.barCount}>
                        {item.total} ({item.joined} joined, {item.hosted}{" "}
                        hosted)
                      </Text>
                    </View>
                    <View style={styles.barTrack}>
                      <View
                        style={[styles.barFill, { width: `${widthPercent}%` }]}
                      />
                    </View>
                  </View>
                );
              })
            ) : (
              <Text style={styles.cellSub}>
                Join or host community drives to see your cause impact breakdown
                here.
              </Text>
            )}
          </View>

          <View style={styles.analyticsCard}>
            <Text style={styles.analyticsTitle}>
              Volunteer Roles & Schedule Summary
            </Text>

            <View style={styles.summaryLine}>
              <Text style={styles.summaryKey}>On-site Volunteer Roles</Text>
              <Text style={styles.summaryVal}>{roleCounts.Volunteer}</Text>
            </View>
            <View style={styles.summaryLine}>
              <Text style={styles.summaryKey}>Supply Donor Roles</Text>
              <Text style={styles.summaryVal}>{roleCounts.Donor}</Text>
            </View>
            <View style={styles.summaryLine}>
              <Text style={styles.summaryKey}>Coordination Support Roles</Text>
              <Text style={styles.summaryVal}>{roleCounts.Support}</Text>
            </View>
            <View style={styles.summaryLineLast}>
              <Text style={styles.summaryKey}>Account ID</Text>
              <Text style={styles.summaryVal}>
                {truncateText(user.id, 18)}
              </Text>
            </View>

            {nextDriveSummary ? (
              <View style={styles.nextDriveBanner}>
                <Text style={styles.nextDriveLabel}>
                  Next Scheduled Drive • {nextDriveSummary.date}
                </Text>
                <Text style={styles.nextDriveTitle}>
                  {truncateText(nextDriveSummary.title, 44)} (
                  {nextDriveSummary.tag})
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Section 01: Participated / Joined Events Table */}
        <View style={styles.sectionHeader} wrap={false}>
          <View style={styles.sectionHeaderLeft}>
            <View style={styles.sectionStepBadge}>
              <Text style={styles.sectionStepText}>01</Text>
            </View>
            <Text style={styles.sectionTitle}>
              Participated Community Events (Joined Drives)
            </Text>
          </View>
          <View style={styles.sectionCountPill}>
            <Text style={styles.sectionCountText}>
              {sortedJoined.length}{" "}
              {sortedJoined.length === 1 ? "Event" : "Events"}
            </Text>
          </View>
        </View>

        {sortedJoined.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No Joined Events Recorded Yet</Text>
            <Text style={styles.emptyDesc}>
              Once you join upcoming community drives on GoodTogether, each RSVP
              and role will appear in this verified activity log.
            </Text>
          </View>
        ) : (
          <View style={styles.table}>
            <View style={styles.tableHeader} fixed>
              <Text style={[styles.thText, styles.colIndex]}>#</Text>
              <Text style={[styles.thText, styles.colMain]}>
                Event Title & Venue
              </Text>
              <Text style={[styles.thText, styles.colCause]}>Cause</Text>
              <Text style={[styles.thText, styles.colDate]}>Event Date</Text>
              <Text style={[styles.thText, styles.colMeta]}>Role & RSVP</Text>
            </View>

            {sortedJoined.map(({ event, record }, index) => {
              const past = isPastEvent(event.eventDate);
              return (
                <View
                  key={record.id}
                  wrap={false}
                  style={[
                    styles.tableRow,
                    index % 2 === 1 ? styles.tableRowAlt : {},
                  ]}
                >
                  <Text style={[styles.cellIndex, styles.colIndex]}>
                    {String(index + 1).padStart(2, "0")}
                  </Text>

                  <View style={styles.colMain}>
                    <Text style={styles.cellTitle}>{event.title}</Text>
                    <Text style={styles.cellSub}>
                      Location: {event.location}
                    </Text>
                    <Text style={styles.cellSub}>
                      Organizer: {event.creatorName}
                    </Text>
                  </View>

                  <View style={styles.colCause}>
                    <View style={styles.badgeCause}>
                      <Text style={styles.badgeCauseText}>
                        {event.eventType}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.colDate}>
                    <Text style={styles.cellTitle}>
                      {safeFormatDate(event.eventDate)}
                    </Text>
                    <View
                      style={
                        past ? styles.badgeCompleted : styles.badgeUpcoming
                      }
                    >
                      <Text
                        style={
                          past
                            ? styles.badgeCompletedText
                            : styles.badgeUpcomingText
                        }
                      >
                        {past ? "Completed" : "Upcoming"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.colMeta}>
                    <View style={styles.badgeRole}>
                      <Text style={styles.badgeRoleText}>{record.role}</Text>
                    </View>
                    <Text style={styles.cellSub}>
                      Joined: {safeFormatDate(record.joinedAt)}
                    </Text>
                    <Text style={styles.cellSub}>
                      Turnout: {event.participantsCount} joined
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Section 02: Hosted / Organized Events Table */}
        <View style={styles.sectionHeader} wrap={false}>
          <View style={styles.sectionHeaderLeft}>
            <View style={styles.sectionStepBadge}>
              <Text style={styles.sectionStepText}>02</Text>
            </View>
            <Text style={styles.sectionTitle}>
              Hosted &amp; Organized Community Events
            </Text>
          </View>
          <View style={styles.sectionCountPill}>
            <Text style={styles.sectionCountText}>
              {sortedHosted.length}{" "}
              {sortedHosted.length === 1 ? "Event" : "Events"}
            </Text>
          </View>
        </View>

        {sortedHosted.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No Hosted Drives Published Yet</Text>
            <Text style={styles.emptyDesc}>
              Events you create through the GoodTogether Organizer Studio will
              appear here with live volunteer turnout counts.
            </Text>
          </View>
        ) : (
          <View style={styles.table}>
            <View style={styles.tableHeader} fixed>
              <Text style={[styles.thText, styles.colIndex]}>#</Text>
              <Text style={[styles.thText, styles.colMain]}>
                Drive Title, Venue &amp; Summary
              </Text>
              <Text style={[styles.thText, styles.colCause]}>Cause</Text>
              <Text style={[styles.thText, styles.colDate]}>Schedule</Text>
              <Text style={[styles.thText, styles.colMeta]}>
                Turnout &amp; Status
              </Text>
            </View>

            {sortedHosted.map((event, index) => {
              const past = isPastEvent(event.eventDate);
              return (
                <View
                  key={event.id}
                  wrap={false}
                  style={[
                    styles.tableRow,
                    index % 2 === 1 ? styles.tableRowAlt : {},
                  ]}
                >
                  <Text style={[styles.cellIndex, styles.colIndex]}>
                    {String(index + 1).padStart(2, "0")}
                  </Text>

                  <View style={styles.colMain}>
                    <Text style={styles.cellTitle}>{event.title}</Text>
                    <Text style={styles.cellSub}>
                      Location: {event.location}
                    </Text>
                    {event.description ? (
                      <Text style={styles.cellSub}>
                        {truncateText(event.description, 115)}
                      </Text>
                    ) : null}
                  </View>

                  <View style={styles.colCause}>
                    <View style={styles.badgeCause}>
                      <Text style={styles.badgeCauseText}>
                        {event.eventType}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.colDate}>
                    <Text style={styles.cellTitle}>
                      {safeFormatDate(event.eventDate)}
                    </Text>
                    <Text style={styles.cellSub}>
                      Created: {safeFormatDate(event.createdAt)}
                    </Text>
                  </View>

                  <View style={styles.colMeta}>
                    <Text style={styles.cellTitle}>
                      {event.participantsCount}{" "}
                      {event.participantsCount === 1
                        ? "Volunteer"
                        : "Volunteers"}
                    </Text>
                    <View
                      style={
                        past ? styles.badgeCompleted : styles.badgeUpcoming
                      }
                    >
                      <Text
                        style={
                          past
                            ? styles.badgeCompletedText
                            : styles.badgeUpcomingText
                        }
                      >
                        {past ? "Completed" : "Upcoming"}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Verification Attestation Callout */}
        <View style={styles.attestationBox} wrap={false}>
          <View style={styles.attestationTextCol}>
            <Text style={styles.attestationTitle}>
              Verified Community Activity Summary
            </Text>
            <Text style={styles.attestationBody}>
              This report summarizes verified GoodTogether activity for{" "}
              {user.name} ({user.email}) as of {generatedLabel}, covering{" "}
              {sortedJoined.length} participated{" "}
              {sortedJoined.length === 1 ? "drive" : "drives"},{" "}
              {sortedHosted.length} hosted{" "}
              {sortedHosted.length === 1 ? "initiative" : "initiatives"}, and{" "}
              {totalVolunteersReached} community volunteers mobilized.
            </Text>
          </View>

          <View style={styles.attestationSeal}>
            <Text style={styles.attestationSealTop}>GOODTOGETHER</Text>
            <Text style={styles.attestationSealSub}>Verified Record</Text>
          </View>
        </View>

        {/* Fixed Running Footer on Every Page */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerLeft}>
            GoodTogether — Together We Care, Together We Change •
            goodtogether-uppercodes.vercel.app
          </Text>
          <Text
            style={styles.footerRight}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
