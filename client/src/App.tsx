import type { Ingredient } from "@backend/types";
import { Autocomplete, Stack, TextField } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import "./App.css";
import { CreateIngredient } from "./features/ingredients/CreateIngredientDialog";
import { api } from "./services/api";
import { EMPTY_ARRAY } from "./utils/constants";

const captures = (str: string, regexp: RegExp): string[] =>
  Array.from(str.matchAll(regexp), ([, ...captures]) => captures).flat();

function IngredientsAutocomplete({
  value,
  onValueChange,
}: {
  value: Ingredient | null;
  onValueChange(value: Ingredient | null): void;
}) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["ingredients", inputValue],
    async queryFn() {
      const data = await api.get<Ingredient[]>("/ingredients").json();

      return data.map(({ name, ...rest }) => ({
        ...rest,
        name,
      }));
    },
    staleTime: 30 * 60 * 1000,
    // enabled: !!foodName && foodName.length > 2,
  });

  function getOptions() {
    return data ?? EMPTY_ARRAY;
  }

  const options = getOptions();

  return (
    <Autocomplete<Ingredient>
      sx={{ width: 300 }}
      autoHighlight
      autoSelect
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      isOptionEqualToValue={(option, value) => option.name === value.name}
      getOptionLabel={(option) => option.name}
      options={options}
      loading={isLoading}
      value={value}
      onChange={(_, v) => {
        onValueChange(v);
      }}
      inputValue={inputValue}
      onInputChange={(_, v) => {
        setInputValue(v);
      }}
      renderInput={(params) => (
        <TextField {...params} label="Foods" size="small" variant="filled" />
      )}
    />
  );
}

type Measure = {
  id: string;
  name: string;
};

function parseMeasure(str: string) {
  return captures(
    str.trim(),
    /([+-]?(?:[0-9]*[.])?[0-9]+)\s*(kg|g|tsp|tbsp|large|medium|small)?/g,
  );
}

function MeasureAutocomplete({
  value,
  onValueChange,
}: {
  value: Measure | null;
  onValueChange(value: Measure | null): void;
}) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const [quantity, measure = "unit"] = parseMeasure(inputValue);

  const { data, isLoading } = useQuery({
    queryKey: ["measures"],
    async queryFn() {
      return ["", "ml", "g", "kg", "lb", "tsp", "oz", "tbsp"].map((name) => ({
        id: name,
        name,
      }));
    },
  });

  function getOptions() {
    if (!quantity) return EMPTY_ARRAY;

    return (
      data?.map(({ name }) => ({
        id: name,
        name: `${quantity} ${name}`,
      })) ?? EMPTY_ARRAY
    );
  }

  const options = getOptions();

  return (
    <Autocomplete<Measure>
      sx={{ width: 200 }}
      filterOptions={(options, { inputValue }) =>
        options.filter(
          (option) =>
            option.name.includes(inputValue) ||
            option.name.replaceAll(/\s*/g, "").includes(inputValue),
        )
      }
      autoHighlight
      autoSelect
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      isOptionEqualToValue={(option, value) => option.name === value.name}
      getOptionLabel={(option) => option.name}
      options={options}
      loading={isLoading}
      value={value}
      onChange={(_, v) => {
        onValueChange(v);
      }}
      inputValue={inputValue}
      onInputChange={(_, v) => {
        setInputValue(v);
      }}
      renderInput={(params) => (
        <TextField {...params} label="Measure" size="small" variant="filled" />
      )}
    />
  );
}

function App() {
  const [ingredients, setIngredients] = useState<
    { ingredient: Ingredient | null; measure: Measure | null }[]
  >([{ ingredient: null, measure: null }]);

  return (
    <Stack component="main" spacing={2} sx={{ alignItems: "start" }}>
      <CreateIngredient />
      {ingredients.map(({ ingredient, measure }, i) => {
        return (
          <Stack direction="row">
            <MeasureAutocomplete
              value={measure}
              onValueChange={(measure) => {
                setIngredients((prev) =>
                  prev.toSpliced(i, 1, { ingredient, measure }),
                );
              }}
            />
            <IngredientsAutocomplete
              value={ingredient}
              onValueChange={(ingredient) => {
                setIngredients((prev) =>
                  prev.toSpliced(i, 1, { ingredient, measure }),
                );
              }}
            />
          </Stack>
        );
      })}
    </Stack>
  );
}

export default App;
