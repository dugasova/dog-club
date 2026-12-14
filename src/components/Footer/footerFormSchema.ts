import { z } from 'zod';

export const footerFormSchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().trim().min(2, t('experts.form.validation.nameMin')),
    message: z.string().trim().min(1, t('footer.form.validation.messageRequired')),
    privacy: z.boolean().refine((val) => val === true, {
      message: t('experts.form.validation.privacyRequired'),
    }),
  });

export type FooterFormData = z.infer<ReturnType<typeof footerFormSchema>>;
