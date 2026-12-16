import { useNavigate } from "react-router-dom";
import { useAuth } from "@/services/auth";
import { ROUTES } from "@/constants/routes";
import { HeroSection } from "@/pages/landing/HeroSection";
import { LandscapeBand } from "@/pages/landing/LandscapeBand";
import { ProblemSolution } from "@/pages/landing/ProblemSolution";
import { HowItWorks } from "@/pages/landing/HowItWorks";
import { WhatYouMonitor } from "@/pages/landing/WhatYouMonitor";
import { NextGenSolutions } from "@/pages/landing/NextGenSolutions";
import { SustainableCard } from "@/pages/landing/SustainableCard";
import { JoinCTA } from "@/pages/landing/JoinCTA";
import { LandingFooter } from "@/pages/landing/LandingFooter";

export const LandingPage = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate(isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LOGIN);
  };

  return (
    <div
      className="min-h-screen"
      style={{
        background: "#f3eee5",
        color: "var(--sf-fg)",
        fontFamily: "var(--sf-font-display)",
      }}
    >
      <HeroSection onLogin={handleLogin} isLoading={isLoading} error={null} />
      <LandscapeBand />
      {/* <StatsRow /> */}
      <ProblemSolution />
      <HowItWorks />
      <WhatYouMonitor />
      <NextGenSolutions />
      <SustainableCard />
      <JoinCTA onLogin={handleLogin} />
      <LandingFooter />
    </div>
  );
};
