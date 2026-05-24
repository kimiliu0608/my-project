"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Send, Mail, Loader2 } from "lucide-react";
import api from "@/lib/api";
import type { UserRole } from "@/type";

// UI Imports
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

const formSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  content: z.string().min(10, "Message must be at least 10 characters"),
});

type FormValues = z.infer<typeof formSchema>;

interface MailerProps {
  role: UserRole;
  buttonLabel?: string;
}

export default function Mailer({ role, buttonLabel }: MailerProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      subject: "",
      content: "",
    },
  });

  // FIX: Reset loading state if dialog is closed manually
  useEffect(() => {
    if (!open) {
      setIsLoading(false);
      form.reset(); // Optional: reset form when closed
    }
  }, [open, form]);

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true); // 1. Start Loading
    try {
      await api.post("/communication/send", {
        role: role,
        subject: values.subject,
        content: values.content,
      });

      toast.success(`Emails sent to ${role}s successfully!`);
      setOpen(false); // 2. Close on Success
    } catch (error: any) {
      console.error("Mailer Error:", error);
      const msg = error.response?.data?.message || "Failed to send emails";
      toast.error(msg);
      // Note: We DO NOT close the dialog here so user can retry
    } finally {
      setIsLoading(false); // 3. Stop Loading (Always runs)
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Mail className="h-4 w-4" />
          {buttonLabel ||
            `Email ${role.charAt(0).toUpperCase() + role.slice(1)}s`}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Send Announcement</DialogTitle>
          <DialogDescription>
            This will send an email to all users with the role:{" "}
            <span className="font-semibold text-primary capitalize">
              {role}
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="space-y-4">
            {/* Subject Field */}
            <Controller
              name="subject"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="subject">Subject</FieldLabel>
                  <Input
                    id="subject"
                    placeholder="e.g. Important Update Regarding..."
                    {...field}
                    disabled={isLoading}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {/* Content Field */}
            <Controller
              name="content"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="content">Message Content</FieldLabel>
                  <Textarea
                    id="content"
                    placeholder="Type your message here..."
                    className="min-h-[150px] resize-none"
                    {...field}
                    disabled={isLoading}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter className="mt-6">
            <Button type="submit" className="w-full gap-2" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" /> Send Email
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
