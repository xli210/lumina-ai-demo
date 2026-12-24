import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { AccountProfile } from "./account-profile";
import { InviteFriends } from "./invite-friends";
import { SocialRewardCard } from "./social-reward-card";
import { getOrCreateReferralCode, getReferralStats } from "@/lib/referral-server";
import { referralLink } from "@/lib/referral";
import { getSocialRewardState } from "@/lib/social-reward-server";
import { ProMemberCard } from "./pro-member-card";
import { proStatusOf, proUseCaseFrom } from "@/lib/pro-member-server";
import { proBonusPercent, proBonusRiseSentence, proPackOption } from "@/lib/pro-member";
import { ProJoinNote } from "./pro-join-note";
import { ChristmasClaim } from "../components/christmas-claim";
import { ChristmasDraw } from "../components/christmas-draw";
import { AUTO_RECHARGE_EXTRA_BONUS_PERCENT, CREDIT_PACKS } from "@/lib/credit-packs";
import { HEADSWAP_PRO_BATCH_MAX } from "@/lib/headswap-pro";

export const metadata: Metadata = { robots: { index: false, follow: true } };

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch profile data
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const [code, stats, postReward, pro] = await Promise.all([
    getOrCreateReferralCode(user.id),
    getReferralStats(user.id),
    getSocialRewardState(user.id),
    // full: the page shows the credits used, so they are read in full.
    proStatusOf(user.id, { full: true }),
  ]);
  // NanoPocket Pro (lib/pro-member.ts): the packs as a Pro member gets them, small to big.
  const proPacks = CREDIT_PACKS.filter((p) => p.id !== "starter").map((p) => {
    const o = proPackOption(p);
    return { name: p.name, label: o.label, credits: o.credits, perDollar: o.perDollar, onSale: o.onSale };
  });

  return (
    <main className="relative min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-3xl px-6 pt-28 pb-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Your Account</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your profile and account settings
          </p>
          <p className="mt-2 text-sm">
            <Link href="/facestudio-v/videos" className="font-medium text-primary underline-offset-4 hover:underline">
              My videos
            </Link>
            <span className="text-muted-foreground"> (Video FaceSwap 2.5 Online: kept 24 hours, 7 days once you have added credits)</span>
          </p>
          <p className="mt-1 text-sm">
            <Link href="/my-images" className="font-medium text-primary underline-offset-4 hover:underline">
              My images
            </Link>
            <span className="text-muted-foreground"> (Nano FaceSwap Pro, Nano FaceStudio Online, Nano HeadSwap Pro and SpotEdit, kept about a day)</span>
          </p>
        </div>
        <ChristmasClaim className="mb-6" showDrawLink={false} />
        <ChristmasDraw className="mb-6" />
        {pro.active && (
          <ProMemberCard
            purchases={pro.activity.purchases}
            creditsUsed={pro.activity.creditsUsed}
            bonusPercent={proBonusPercent()}
            bonusRise={proBonusRiseSentence()}
            packs={proPacks}
            autoBonusPercent={AUTO_RECHARGE_EXTRA_BONUS_PERCENT}
            batchMax={HEADSWAP_PRO_BATCH_MAX}
            initialUseCase={proUseCaseFrom(user.user_metadata)}
          />
        )}
        {!pro.active && (
          <ProJoinNote paidCents={pro.activity.paidCents} purchases={pro.activity.purchases} creditsUsed={pro.activity.creditsUsed} />
        )}
        {code && (
          <InviteFriends link={referralLink(code)} signups={stats.signups} rewarded={stats.rewarded} />
        )}
        {postReward && <SocialRewardCard {...postReward} />}
        <AccountProfile user={user} profile={profile} />
      </div>
      <Footer />
    </main>
  );
}
