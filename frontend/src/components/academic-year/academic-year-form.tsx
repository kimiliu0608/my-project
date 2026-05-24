import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import toast from "react-hot-toast";

import api from "@/lib/api";
import { formSchema, type AcademicYear, type FormValues } from "./schema";

// UI Imports
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { CustomInput } from "@/components/global/CustomInput";
import { CustomSelect } from "@/components/global/CustomSelect";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: AcademicYear | null;
  onSuccess: () => void;
}

export function AcademicYearForm({
  open,
  onOpenChange,
  initialData,
  onSuccess,
}: Props) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      isCurrent: false,
    },
  });

  // Reset form when dialog opens or data changes
  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name,
        fromYear: new Date(initialData.fromYear),
        toYear: new Date(initialData.toYear),
        isCurrent: initialData.isCurrent,
      });
    } else {
      form.reset({
        name: "",
        fromYear: undefined,
        toYear: undefined,
        isCurrent: false,
      });
    }
  }, [initialData, form, open]);

  const onSubmit = async (values: FormValues) => {
    try {
      if (initialData) {
        await api.put(`/academic-years/${initialData._id}`, values);
        toast.success("Academic year updated");
      } else {
        await api.post("/academic-years", values);
        toast.success("Academic year created");
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";

      toast.error(errorMessage);
    }
  };

  const isCurrent = form.watch("isCurrent");
  const terms = ["semester 1", "semester 2", "semester 3"];
  const pending = form.formState.isSubmitting;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {initialData ? "Edit Year" : "New Academic Year"}
          </DialogTitle>
          <DialogDescription>
            Set the duration for this session.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="space-y-4">
            {/* Name Field */}
            <CustomInput
              control={form.control}
              name="name"
              label="Year Name"
              placeholder="2026"
              disabled={pending}
            />

            {/* Date Fields Grid */}
            <div className="grid grid-cols-2 gap-4">
              {/* Start Date */}
              <Controller
                name="fromYear"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Start Date</FieldLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          autoFocus
                        />
                      </PopoverContent>
                    </Popover>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* End Date */}
              <Controller
                name="toYear"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>End Date</FieldLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < form.getValues("fromYear")}
                          autoFocus
                        />
                      </PopoverContent>
                    </Popover>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            {/* Checkbox */}
            <Controller
              name="isCurrent"
              control={form.control}
              render={({ field: { value, onChange, ...field } }) => (
                <Field>
                  <div className="flex gap-2 rounded-md border p-4">
                    <Checkbox
                      id="isCurrent"
                      checked={value}
                      onCheckedChange={onChange}
                      {...field}
                    />
                    <div className="space-y-1 leading-none">
                      <FieldLabel
                        htmlFor="isCurrent"
                        className="cursor-pointer"
                      >
                        Set as Active
                      </FieldLabel>
                      <p className="text-[0.8rem] text-muted-foreground mt-1">
                        Automatically deactivates others.
                      </p>
                    </div>
                  </div>
                </Field>
              )}
            />
            {/* Term Selection */}
            {isCurrent && (
              <CustomSelect
                control={form.control}
                name="term"
                label="Term"
                options={terms.map((term) => ({
                  label: term,
                  value: term,
                }))}
                placeholder="Select Term"
                disabled={pending}
              />
            )}
          </FieldGroup>

          <DialogFooter className="mt-6">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
