<script setup lang="ts">
import SiteFooter from "@/components/SiteFooter.vue";
import SiteHeader from "@/components/SiteHeader.vue";
import CatalogSection from "@/components/home/CatalogSection.vue";
import CtaSection from "@/components/home/CtaSection.vue";
import ExamplesSection from "@/components/home/ExamplesSection.vue";
import FeaturesSection from "@/components/home/FeaturesSection.vue";
import HeroSection from "@/components/home/HeroSection.vue";
import PrinciplesSection from "@/components/home/PrinciplesSection.vue";
import QuickStartSection from "@/components/home/QuickStartSection.vue";
import SkillsSection from "@/components/home/SkillsSection.vue";
import StackSection from "@/components/home/StackSection.vue";
</script>

<template>
  <div class="min-h-screen bg-canvas">
    <a
      href="#main-content"
      class="sr-only rounded-lg bg-primary px-3 py-2 text-sm font-medium text-inverted focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-toast"
    >
      跳到主要内容
    </a>

    <SiteHeader />

    <main id="main-content" tabindex="-1" class="outline-hidden">
      <HeroSection />
      <StackSection />
      <FeaturesSection />
      <CatalogSection />
      <QuickStartSection />
      <PrinciplesSection />
      <ExamplesSection />
      <SkillsSection />
      <CtaSection />
    </main>

    <SiteFooter />
  </div>
</template>
