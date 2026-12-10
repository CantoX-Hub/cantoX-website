import type { ListField, ListItem, ListKey, SectionSpec } from "@/app/types/wedding.types";

export function listSection(
  listKey: ListKey,
  label: string,
  itemName: string,
  max: number,
  fields: ListField[]
): SectionSpec {
  return { kind: "list", id: listKey, listKey, label, itemName, max, fields };
}

export const QUESTION_FIELDS: ListField[] = [
  { key: "question", label: "Question", type: "text", required: true },
  { key: "answer", label: "Answer", type: "textarea", required: true },
];

export const WISHLIST_FIELDS: ListField[] = [
  { key: "name", label: "Item name", type: "text", required: true },
  { key: "category", label: "Category", type: "text" },
  { key: "image", label: "Picture", type: "image" },
  { key: "link", label: "Shop link", type: "url" },
];

const item = (name: string, category: string, file: string, rating: number): ListItem => ({
  name,
  category,
  image: `/templates/shared/wishlist/${file}`,
  rating: String(rating),
});

export const SAMPLE_WISHLIST: ListItem[] = [
  item("Velvet sofa", "Living room", "sofa.png", 3),
  item("Air conditioner", "Appliances", "air-conditioner.jpg", 5),
  item("Ninja blending set", "Kitchen", "blender.jpg", 3),
  item("Standing refrigerator", "Kitchen", "fridge.jpg", 5),
  item("Air fryer", "Kitchen", "air-fryer.jpg", 3),
  item("Standing fan", "Appliances", "fan.jpg", 5),
  item("Food processor", "Kitchen", "blender.jpg", 3),
  item("Double door fridge", "Kitchen", "fridge.jpg", 5),
];

const LENS = "/templates/burgundy-navy";

/** The 13 gallery tiles both wishlist designs use */
export const SAMPLE_LENS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 11].map(
  (n) => `${LENS}/lens-${n}.webp`
);
