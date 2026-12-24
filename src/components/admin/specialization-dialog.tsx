"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateSpecialization,
  useUpdateSpecialization,
} from "@/hooks/use-admin";
import { ApiError, type Specialization } from "@/lib/api";
import {
  specializationSchema,
  type SpecializationFormValues,
  type SpecializationInput,
} from "@/lib/schemas/admin";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
}

export function SpecializationDialog({
  specialization,
}: {
  specialization?: Specialization;
}) {
  const [open, setOpen] = useState(false);
  const createMutation = useCreateSpecialization();
  const updateMutation = useUpdateSpecialization();
  const isEdit = Boolean(specialization);
  const mutation = isEdit ? updateMutation : createMutation;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SpecializationFormValues, unknown, SpecializationInput>({
    resolver: zodResolver(specializationSchema),
    defaultValues: {
      name: specialization?.name ?? "",
      description: specialization?.description ?? "",
    },
  });

  const onSubmit = (data: SpecializationInput) => {
    const payload = {
      name: data.name,
      ...(data.description ? { description: data.description } : {}),
    };

    const onSuccess = () => {
      if (!isEdit) reset({ name: "", description: "" });
      setOpen(false);
    };

    if (specialization) {
      updateMutation.mutate(
        { id: specialization.id, payload },
        { onSuccess },
      );
    } else {
      createMutation.mutate(payload, { onSuccess });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant={isEdit ? "ghost" : "default"}
            size={isEdit ? "icon-sm" : "default"}
            aria-label={isEdit ? "Edit specialization" : undefined}
            title={isEdit ? "Edit specialization" : undefined}
          />
        }
      >
        {isEdit ? (
          <Pencil className="size-3.5 text-muted-foreground" />
        ) : (
          <>
            <Plus className="size-4" />
            Add specialization
          </>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit specialization" : "Add specialization"}
          </DialogTitle>
          <DialogDescription>
            Specializations group doctors and power the public directory.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="specialization-name">Name</Label>
            <Input id="specialization-name" {...register("name")} />
            <FieldError message={errors.name?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="specialization-description">Description</Label>
            <Textarea
              id="specialization-description"
              rows={3}
              {...register("description")}
            />
            <FieldError message={errors.description?.message} />
          </div>

          {mutation.isError && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {mutation.error instanceof ApiError
                ? mutation.error.message
                : "Could not save the specialization."}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending
                ? "Saving…"
                : isEdit
                  ? "Save changes"
                  : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
