import type { ReactElement } from "react";
import { MobileShowcase } from "../../shared/mobile-showcase";
import type { MobileScreenProps } from "../../shared/mobile-screen";
import vitamins from "../../../public/foods/vitamnis.jpeg";
import macros from "../../../public/foods/macros.jpeg";
import fattyAcids from "../../../public/foods/fatty-acids.jpeg";

const foods: MobileScreenProps[] = [
  {
    title: "Vitamins",
    description: "Explore the vitamins in your food and see how each serving compares with daily reference values.",
    screenshots: [
      { image: vitamins, description: "Food details showing vitamin amounts and daily reference values" },
    ],
  },
  {
    title: "Macros",
    description: "See protein, carbs, fats, and fibre for your selected serving and how they compare with daily targets.",
    screenshots: [
      { image: macros, description: "Food details showing protein, carbohydrates, fat, and fibre per serving" },
    ],
  },
  {
    title: "Fatty Acids",
    description: "Take a closer look at saturated, monounsaturated, and polyunsaturated fats, alongside cholesterol.",
    screenshots: [
      { image: fattyAcids, description: "Food details showing the fatty acid breakdown and cholesterol" },
    ],
  },
];

export function Food(): ReactElement {
  return (
    <MobileShowcase
      id="food"
      title="Food"
      subtitle="Get to know your food. Explore vitamins, macros, and fatty acids in every serving."
      items={foods}
    />
  );
}
