import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const sessions = pgTable("session", {
  id: text().primaryKey(),
  expiresAt: integer().notNull(),
  userId: uuid().notNull().references(() => users.id),
});

export const users = pgTable("user", {
  id: uuid().primaryKey().defaultRandom(),
  username: text().notNull(),
  email: text().notNull(),
  password: text().notNull(),
});

export const recipes = pgTable("recipe", {
  id: uuid().primaryKey().defaultRandom(),
  title: text().notNull().unique(),
  description: text(),
  createdAt: timestamp({ mode: "string" }).defaultNow().notNull(),
});

export const ingredients = pgTable("ingredient", {
  id: uuid().primaryKey().defaultRandom(),
  usdaId: text().notNull(),
  name: text().notNull().unique(),
  description: text(),
  weightSmall: real(),
  weightMedium: real(),
  weightLarge: real(),
});

export const ingredientsRelations = relations(ingredients, ({ one }) => ({
  foods: one(foods, {
    fields: [ingredients.usdaId],
    references: [foods.id],
  }),
}));

export const foods = pgTable("usda_food", {
  id: text().primaryKey(),
  foundation: boolean().notNull(),
  name: text().notNull().unique(),
  description: text(),
  carbs: real(),
  protein: real(),
  fat: real(),
  kcal: real(),
  weightSmall: real(),
  weightMedium: real(),
  weightLarge: real(),
});

export const foodsRelations = relations(foods, ({ many }) => ({
  ingredients: many(ingredients),
}));
