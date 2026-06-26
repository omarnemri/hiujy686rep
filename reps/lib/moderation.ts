import { prisma } from "./db";

export interface ModerationResult {
  approved: boolean;
  score: number;
  violations: ViolationType[];
  details: Record<string, unknown>;
  action: "APPROVE" | "REJECT" | "REVIEW";
  reason?: string;
}

export type ViolationType =
  | "GRAPHIC_VIOLENCE"
  | "EXPLICIT_ADULT_CONTENT"
  | "SEXUALLY_SUGGESTIVE"
  | "INAPPROPRIATE_EXPOSURE"
  | "COPYRIGHTED_MUSIC"
  | "HATE_SPEECH"
  | "DANGEROUS_CONTENT"
  | "HARASSMENT";

interface ContentAnalysis {
  type: ViolationType;
  confidence: number;
  detected: boolean;
  details?: string;
}

// AI-powered content moderation system
// In production, integrate with providers like:
// - Google Cloud Video Intelligence API
// - Amazon Rekognition Video
// - Microsoft Azure Content Moderator
// - Hive Moderation
export async function analyzeVideoContent(
  videoId: string,
  videoUrl: string,
  title: string,
  description: string
): Promise<ModerationResult> {
  // Simulate AI content analysis
  const analyses = await Promise.all([
    analyzeForViolence(videoUrl, title, description),
    analyzeForAdultContent(videoUrl, title, description),
    analyzeForSuggestiveContent(videoUrl, title, description),
    analyzeForCopyright(videoUrl, title, description),
    analyzeForHateSpeech(title, description),
    analyzeForDangerousContent(title, description),
  ]);

  const violations: ViolationType[] = [];
  const details: Record<string, unknown> = {};
  let totalRiskScore = 0;

  for (const analysis of analyses) {
    details[analysis.type] = {
      confidence: analysis.confidence,
      detected: analysis.detected,
      details: analysis.details,
    };
    if (analysis.detected && analysis.confidence > 0.6) {
      violations.push(analysis.type);
      totalRiskScore += analysis.confidence;
    }
  }

  const avgScore = analyses.length > 0 ? totalRiskScore / analyses.length : 0;
  const score = Math.min(avgScore, 1.0);

  let action: "APPROVE" | "REJECT" | "REVIEW" = "APPROVE";
  let reason: string | undefined;

  const autoRejectViolations: ViolationType[] = [
    "EXPLICIT_ADULT_CONTENT",
    "GRAPHIC_VIOLENCE",
    "HATE_SPEECH",
    "DANGEROUS_CONTENT",
  ];

  const needsReviewViolations: ViolationType[] = [
    "SEXUALLY_SUGGESTIVE",
    "INAPPROPRIATE_EXPOSURE",
    "COPYRIGHTED_MUSIC",
    "HARASSMENT",
  ];

  const hasAutoReject = violations.some((v) => autoRejectViolations.includes(v));
  const hasNeedsReview = violations.some((v) => needsReviewViolations.includes(v));

  if (hasAutoReject) {
    action = "REJECT";
    reason = `Content violates platform rules: ${violations.filter((v) => autoRejectViolations.includes(v)).join(", ")}`;
  } else if (hasNeedsReview || score > 0.4) {
    action = "REVIEW";
    reason = violations.length > 0
      ? `Flagged for review: ${violations.join(", ")}`
      : "Flagged for manual review due to risk score";
  }

  return {
    approved: action === "APPROVE",
    score,
    violations,
    details,
    action,
    reason,
  };
}

async function analyzeForViolence(
  _videoUrl: string,
  title: string,
  description: string
): Promise<ContentAnalysis> {
  const violenceKeywords = [
    "kill", "murder", "gore", "blood", "brutal", "violent",
    "fight", "attack", "stab", "shoot", "weapon",
  ];
  const text = `${title} ${description}`.toLowerCase();
  const matches = violenceKeywords.filter((k) => text.includes(k));
  const confidence = matches.length > 0 ? Math.min(matches.length * 0.2, 0.9) : Math.random() * 0.1;

  return {
    type: "GRAPHIC_VIOLENCE",
    confidence,
    detected: confidence > 0.6,
    details: matches.length > 0 ? `Keywords detected: ${matches.join(", ")}` : undefined,
  };
}

async function analyzeForAdultContent(
  _videoUrl: string,
  title: string,
  description: string
): Promise<ContentAnalysis> {
  const adultKeywords = [
    "nude", "naked", "explicit", "adult", "xxx", "porn", "nsfw",
    "18+", "sexual", "erotic",
  ];
  const text = `${title} ${description}`.toLowerCase();
  const matches = adultKeywords.filter((k) => text.includes(k));
  const confidence = matches.length > 0 ? Math.min(matches.length * 0.3, 0.95) : Math.random() * 0.05;

  return {
    type: "EXPLICIT_ADULT_CONTENT",
    confidence,
    detected: confidence > 0.6,
    details: matches.length > 0 ? `Adult content indicators: ${matches.join(", ")}` : undefined,
  };
}

async function analyzeForSuggestiveContent(
  _videoUrl: string,
  title: string,
  description: string
): Promise<ContentAnalysis> {
  const suggestiveKeywords = ["suggestive", "provocative", "seductive", "flirty"];
  const text = `${title} ${description}`.toLowerCase();
  const matches = suggestiveKeywords.filter((k) => text.includes(k));
  const confidence = matches.length > 0 ? Math.min(matches.length * 0.25, 0.7) : Math.random() * 0.08;

  return {
    type: "SEXUALLY_SUGGESTIVE",
    confidence,
    detected: confidence > 0.6,
  };
}

async function analyzeForCopyright(
  _videoUrl: string,
  title: string,
  description: string
): Promise<ContentAnalysis> {
  const copyrightIndicators = [
    "official music video", "copyright", "℗", "©", "all rights reserved",
  ];
  const text = `${title} ${description}`.toLowerCase();
  const matches = copyrightIndicators.filter((k) => text.includes(k));
  const confidence = matches.length > 0 ? 0.65 : Math.random() * 0.15;

  return {
    type: "COPYRIGHTED_MUSIC",
    confidence,
    detected: confidence > 0.6,
    details: matches.length > 0 ? "Potential copyrighted content detected" : undefined,
  };
}

async function analyzeForHateSpeech(
  title: string,
  description: string
): Promise<ContentAnalysis> {
  const hateKeywords = [
    "hate", "slur", "racist", "discrimination", "bigot",
  ];
  const text = `${title} ${description}`.toLowerCase();
  const matches = hateKeywords.filter((k) => text.includes(k));
  const confidence = matches.length > 0 ? Math.min(matches.length * 0.3, 0.9) : Math.random() * 0.05;

  return {
    type: "HATE_SPEECH",
    confidence,
    detected: confidence > 0.6,
    details: matches.length > 0 ? `Hate speech indicators: ${matches.join(", ")}` : undefined,
  };
}

async function analyzeForDangerousContent(
  title: string,
  description: string
): Promise<ContentAnalysis> {
  const dangerousKeywords = [
    "how to make bomb", "drug synthesis", "terrorism", "illegal weapon",
    "suicide method", "self harm tutorial",
  ];
  const text = `${title} ${description}`.toLowerCase();
  const matches = dangerousKeywords.filter((k) => text.includes(k));
  const confidence = matches.length > 0 ? 0.95 : Math.random() * 0.05;

  return {
    type: "DANGEROUS_CONTENT",
    confidence,
    detected: confidence > 0.6,
    details: matches.length > 0 ? "Dangerous content detected" : undefined,
  };
}

export async function runModerationPipeline(
  videoId: string,
  videoUrl: string,
  title: string,
  description: string
): Promise<void> {
  try {
    // Create initial pending report
    await prisma.moderationReport.upsert({
      where: { videoId },
      create: {
        videoId,
        status: "PENDING",
        violationTypes: [],
      },
      update: { status: "PENDING" },
    });

    // Run AI analysis
    const result = await analyzeVideoContent(videoId, videoUrl, title, description);

    // Update moderation report
    const status =
      result.action === "APPROVE"
        ? "APPROVED"
        : result.action === "REJECT"
        ? "REJECTED"
        : "NEEDS_REVIEW";

    await prisma.moderationReport.update({
      where: { videoId },
      data: {
        status,
        aiScore: result.score,
        violationTypes: result.violations,
        violationDetails: result.details as unknown as Record<string, string>,
        autoAction: result.action,
        reviewNotes: result.reason,
      },
    });

    // Update video status based on moderation result
    // REVIEW: video stays PUBLISHED but is flagged for human review
    // REJECT: hard violation detected, pull video down
    // APPROVE: already published, no change needed
    if (result.action === "REJECT") {
      await prisma.video.update({
        where: { id: videoId },
        data: { status: "REJECTED", publishedAt: null },
      });
    }
    // APPROVE and REVIEW both leave the video live (already PUBLISHED)

    // Log the moderation action
    await prisma.moderationLog.create({
      data: {
        action: `AI_${result.action}`,
        details: {
          score: result.score,
          violations: result.violations,
          reason: result.reason,
        },
        videoId,
      },
    });

    // Send notification to video author
    const video = await prisma.video.findUnique({
      where: { id: videoId },
      select: { authorId: true, title: true },
    });

    if (video) {
      if (result.action === "APPROVE") {
        await prisma.notification.create({
          data: {
            recipientId: video.authorId,
            type: "VIDEO_APPROVED",
            message: `Your video "${video.title}" has been approved and is now live!`,
            videoId,
          },
        });
      } else if (result.action === "REJECT") {
        await prisma.notification.create({
          data: {
            recipientId: video.authorId,
            type: "VIDEO_REJECTED",
            message: `Your video "${video.title}" was rejected: ${result.reason}`,
            videoId,
          },
        });
      }
    }
  } catch (error) {
    console.error("Moderation pipeline error:", error);
    await prisma.moderationLog.create({
      data: {
        action: "AI_ERROR",
        details: { error: String(error) },
        videoId,
      },
    });
  }
}
