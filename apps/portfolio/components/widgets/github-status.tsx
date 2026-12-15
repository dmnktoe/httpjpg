"use client";

import { trackOutboundClick } from "@httpjpg/analytics";
import { FooterStatusLine, FooterStatusLineText, FooterStatusLineThumb } from "@httpjpg/ui";

import { useDockOpener } from "@/components/providers/dock-provider";
import type { GithubActivity, GithubProfile } from "@/lib/integrations/github";

export interface GithubStatusProps {
  profile: GithubProfile | null;
  activity: GithubActivity | null;
  loaded: boolean;
}

export function GithubStatus({ profile, activity, loaded }: GithubStatusProps) {
  const openWindow = useDockOpener("activity-monitor");

  if (!profile || !activity) {
    return loaded ? null : <FooterStatusLine label="github" loading />;
  }

  return (
    <FooterStatusLine
      label="github"
      onOpen={openWindow}
      openLabel="Open the activity monitor"
      href={activity.url}
      onClick={() =>
        trackOutboundClick({
          destination: "github",
          href: activity.url,
          label: `${activity.verb} ${activity.repo}`,
        })
      }
    >
      {profile.avatar && <FooterStatusLineThumb src={profile.avatar} shape="circle" />}
      <FooterStatusLineText fixed dim>
        {activity.verb}
      </FooterStatusLineText>
      <FooterStatusLineText>{activity.repo}</FooterStatusLineText>
      {activity.detail && (
        <FooterStatusLineText dim maxWidth="160px">
          {activity.detail}
        </FooterStatusLineText>
      )}
    </FooterStatusLine>
  );
}
