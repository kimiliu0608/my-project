import { useEffect, useState } from "react";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import api from "@/lib/api";
import {
  subjectFormSchema,
  type SubjectFormValues,
  type SubjectData,
} from "./schema";

// UI Imports
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { CustomInput } from "@/components/global/CustomInput";
import { CustomSelect } from "@/components/global/CustomSelect";
import { CustomMultiSelect } from "@/components/global/CustomMultiSelect";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import type { subject } from "@/type";

interface Option {
  _id: string;
  name: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: subject | null;
  onSuccess: () => void;
}

export function SubjectForm({
  open,
  onOpenChange,
  initialData,
  onSuccess,
}: Props) {
  const [teachers, setTeachers] = useState<Option[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);

  // 1. Fetch Teachers for the dropdown
  useEffect(() => {
    if (open) {
      const fetchTeachers = async () => {
        setLoadingOptions(true);
        try {
          const { data } = await api.get("/users?role=teacher");
          setTeachers(data);
        } catch (error) {
          toast.error("Failed to load teachers");
        } finally {
          setLoadingOptions(false);
        }
      };
      fetchTeachers();
    }
  }, [open]);

  const form = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectFormSchema) as Resolver<SubjectFormValues>,
    defaultValues: {
      name: "",
      code: "",
      teacher: [],
      isActive: true,
    },
  });

  // 2. Populate or Reset Form
  // 2. Populate or Reset Form
  useEffect(() => {
    if (initialData) {
      // FIX: Map the array of teacher objects to an array of IDs (strings)
      const teacherIds = initialData.teacher
        ? initialData.teacher.map((t: any) =>
            typeof t === "object" ? t._id : t
          )
        : [];

      form.reset({
        name: initialData.name || "",
        code: initialData.code || "",
        teacher: teacherIds, // <--- Send IDs only, not objects
        isActive: initialData.isActive ?? true,
      });
    } else {
      form.reset({
        name: "",
        code: "",
        teacher: [],
        isActive: true,
      });
    }
  }, [initialData, form, open]);

  const onSubmit = async (values: SubjectFormValues) => {
    // console.log("Submitting:", values);
    try {
      // Logic: Convert empty array -> null for the backend
      const payload = {
        ...values,
        teacher:
          !values.teacher || values.teacher.length === 0
            ? null
            : values.teacher,
      };

      if (initialData) {
        await api.put(`/subjects/${initialData._id}`, payload);
        toast.success("Subject updated successfully");
      } else {
        await api.post("/subjects", payload);
        toast.success("Subject created successfully");
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      const msg =
        error.response?.data?.message || error.message || "Operation failed";
      toast.error(typeof msg === "string" ? msg : "Error occurred");
    }
  };

  const pending = form.formState.isSubmitting;
  const teachersOptions = teachers.map((teacher) => ({
    label: teacher.name,
    value: teacher._id,
  }));

  // console.log(form.formState.errors);
  // console.log(form.getValues());
  // console.log(initialData.teacher);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>
            {initialData ? "Edit Subject" : "Create Subject"}
          </DialogTitle>
          <DialogDescription>
            Add details like subject code and credit score.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="space-y-4">
            {/* Row 1: Name & Code */}
            <div className="grid grid-cols-2 gap-4">
              <CustomInput
                control={form.control}
                name="name"
                label="Name"
                placeholder="Mathematics"
                disabled={pending}
              />

              <CustomInput
                control={form.control}
                name="code"
                label="Code"
                placeholder="MATH-101"
                disabled={pending}
              />
            </div>

            {/* Row 3: Teacher Assignment */}
            <FieldGroup className="space-y-4">
              {/* ... Name and Code Controllers remain the same ... */}

              {/* UPDATED: Multiple Teacher Select */}
              <CustomMultiSelect
                control={form.control}
                name="teacher"
                label="Teacher"
                placeholder="Select teacher..."
                options={teachersOptions}
                loading={loadingOptions}
                disabled={pending}
              />
            </FieldGroup>

            {/* Row 4: Active Checkbox */}
            <Controller
              name="isActive"
              control={form.control}
              render={({
                field: { value, onChange, ...field },
                fieldState,
              }) => (
                <Field data-invalid={fieldState.invalid}>
                  <div className="flex flex-row space-x-3 rounded-md border p-3">
                    <Checkbox
                      id="isActive"
                      checked={value}
                      onCheckedChange={onChange}
                      {...field}
                    />
                    <div className="space-y-1">
                      <FieldLabel
                        htmlFor="isActive"
                        className="cursor-pointer mb-0"
                      >
                        Active Subject
                      </FieldLabel>
                      <p className="text-xs text-muted-foreground">
                        Inactive subjects won't appear in schedules.
                      </p>
                    </div>
                  </div>
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter className="mt-6">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving..." : "Save Subject"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
