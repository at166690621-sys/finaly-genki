import type { ReactElement } from "react";
import { MobileShowcase } from "../../shared/mobile-showcase";
import type { MobileScreenProps } from "../../shared/mobile-screen";
import hydration from "../../../public/features/hydration 2.jpeg";
import hydrationOverview from "../../../public/features/hydration image.jpeg";
import movement from "../../../public/features/movements.jpeg";
import movementOverview from "../../../public/features/movements.2jpeg.jpeg";
import nutrition from "../../../public/features/Nutriton.jpeg";

const features: MobileScreenProps[] = [
  {
    title: "Hydration",
    description: "Log your water intake, set a daily goal, and follow your hydration progress throughout the week.",
    screenshots: [
      { image: hydration, description: "Hydration screen showing weekly water intake and daily progress" },
      { image: hydrationOverview, description: "Daily overview showing logged water and hydration goals" },
    ],
  },
  {
    title: "Movement",
    description: "Track your steps, distance, and activity. Set movement goals and see how your daily efforts add up.",
    screenshots: [
      { image: movement, description: "Movement screen showing weekly steps and calories burned" },
      { image: movementOverview, description: "Daily overview showing steps and movement goals" },
    ],
  },
  {
    title: "Nutrition",
    description: "Log your meals and keep track of calories, protein, carbs, fats, and fibre against your daily targets.",
    screenshots: [
      { image: nutrition, description: "Nutrition screen showing calorie, protein, carbohydrate, fat, and fibre targets" },
    ],
  },
];

export function Features(): ReactElement {
  return (
    <MobileShowcase
      id="features"
      title="Features"
      subtitle="Bring hydration, movement, and nutrition together. Small habits, everyday progress."
      items={features}
    />
  );
}
