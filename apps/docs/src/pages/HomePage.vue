<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import SiteFooter from "@/components/SiteFooter.vue";
import SiteHeader from "@/components/SiteHeader.vue";
import CatalogSection from "@/components/home/CatalogSection.vue";
import CtaSection from "@/components/home/CtaSection.vue";
import ExamplesSection from "@/components/home/ExamplesSection.vue";
import FeaturesSection from "@/components/home/FeaturesSection.vue";
import HeroSection from "@/components/home/HeroSection.vue";
import OpenSourceSection from "@/components/home/OpenSourceSection.vue";
import PrinciplesSection from "@/components/home/PrinciplesSection.vue";
import QuickStartSection from "@/components/home/QuickStartSection.vue";
import SkillsSection from "@/components/home/SkillsSection.vue";
import StackSection from "@/components/home/StackSection.vue";

let observer: IntersectionObserver | undefined;

onMounted(() => {
  const targets = document.querySelectorAll<HTMLElement>(".vz-reveal");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer?.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -48px 0px", threshold: 0.04 },
  );

  targets.forEach((el) => observer?.observe(el));
});

onBeforeUnmount(() => {
  observer?.disconnect();
});
</script>

<template>
  <div class="vz-root min-h-screen">
    <a
      href="#main-content"
      class="sr-only rounded-md bg-primary px-3 py-2 text-sm font-medium text-inverted focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-toast"
    >
      跳到主要内容
    </a>

    <SiteHeader />

    <main id="main-content" tabindex="-1" class="outline-hidden">
      <HeroSection />
      <StackSection />
      <OpenSourceSection />
      <FeaturesSection class="vz-reveal" />
      <CatalogSection class="vz-reveal" />
      <QuickStartSection class="vz-reveal" />
      <PrinciplesSection class="vz-reveal" />
      <ExamplesSection class="vz-reveal" />
      <SkillsSection class="vz-reveal" />
      <CtaSection class="vz-reveal" />
    </main>

    <SiteFooter />
  </div>
</template>
