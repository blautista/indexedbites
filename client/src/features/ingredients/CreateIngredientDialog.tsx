import {
  Autocomplete,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  TextField,
  Typography,
  type DialogProps,
} from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "../../services/api";
import { useState, type SubmitEvent } from "react";
import { EMPTY_ARRAY } from "../../utils/constants";
import type { Food, IngredientInsert } from "@backend/types";
import { isHTTPError } from "ky";

export function CreateIngredient() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="contained"
        onClick={() => {
          setOpen(true);
        }}
      >
        Create ingredient
      </Button>
      <CreateIngredientDialog
        open={open}
        onClose={() => setOpen(false)}
        onSuccess={() => setOpen(false)}
      />
    </>
  );
}

interface CreateIngredientDialogProps extends DialogProps {
  onSuccess(): void;
}

function CreateIngredientDialog({
  onSuccess,
  ...rest
}: CreateIngredientDialogProps) {
  const [food, setFood] = useState<Food | null>(null);
  const { mutate, isPending, error } = useMutation({
    async mutationFn(values: IngredientInsert) {
      return await api.post("/ingredients", { json: values });
    },
    onSuccess,
  });

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!food) return;

    const formData = new FormData(e.target);
    const data: IngredientInsert = {
      usdaId: food.id,
      name: formData.get("name") as string,
    };

    mutate(data);
  };

  return (
    <Dialog {...rest}>
      <DialogTitle>New Ingredient</DialogTitle>
      <DialogContent>
        <DialogContentText>Create new ingredient!</DialogContentText>
        <Stack
          component="form"
          spacing={2}
          onSubmit={handleSubmit}
          id="create-ingredient-form"
          sx={{ py: 2 }}
        >
          <TextField
            label="Name"
            required
            name="name"
            autoFocus
            helperText="Name of the ingredient"
          />
          <FoodAutocomplete value={food} onValueChange={setFood} />
          {isHTTPError(error) && (
            <Typography color="error">{error.response.statusText} </Typography>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button
          type="submit"
          loading={isPending}
          variant="contained"
          form="create-ingredient-form"
        >
          Submit
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function FoodAutocomplete({
  value,
  onValueChange,
}: {
  value: Food | null;
  onValueChange: (value: Food | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["foods", inputValue],
    async queryFn() {
      const res = await api.get(`/foods/${inputValue}`);

      const data = (await res.json()) as Food[];

      return data.map(({ name, ...rest }) => ({
        ...rest,
        name: name,
      }));
    },
    staleTime: 30 * 60 * 1000,
    enabled: !!inputValue && inputValue.length > 2,
  });

  return (
    <Autocomplete
      sx={{ width: 300 }}
      filterOptions={(options) => options}
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      isOptionEqualToValue={(option, value) => option.name === value.name}
      getOptionLabel={(option) => option.name}
      options={data ?? EMPTY_ARRAY}
      loading={isLoading}
      inputValue={inputValue}
      onInputChange={(_, v) => {
        setInputValue(v);
      }}
      value={value}
      onChange={(_, v) => {
        onValueChange(v);
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          name="usdaId"
          required
          helperText="The food source to pull nutrient information from."
          label="Nutrient source"
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              endAdornment: (
                <>
                  {isLoading ? (
                    <CircularProgress color="inherit" size={20} />
                  ) : null}
                  {params.slotProps.input.endAdornment}
                </>
              ),
            },
          }}
        />
      )}
    />
  );
}
