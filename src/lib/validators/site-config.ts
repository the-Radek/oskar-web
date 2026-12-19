import z from 'zod';

const isoDate = z.iso.date().transform((value) => new Date(value));
const time = z.string().regex(/^\d{1,2}:\d{2}$/, 'Expected HH:MM');
const file = z.string().min(1);

const TurnusSchema = z
  .object({
    title: z.string().min(1),
    from: isoDate,
    to: isoDate,
    price: z.number().int().positive(),
    phone: z.string().min(1),
    text: z.string(),
    image: file,
    imageAlt: z.string().min(1),
  })
  .refine(({ from, to }) => from <= to, {
    message: '"to" must not be before "from"',
    path: ['to'],
  });

export const SiteConfigSchema = z.object({
  titleTemplate: z.string().includes('%s'),
  season: z.object({
    banner: file,
    turnusy: z.array(TurnusSchema).min(1),
    departure: z.object({
      place: z.string().min(1),
      note: z.string(),
      time,
      arrive: time,
      return: time,
      maps: z.object({
        departure: z.url(),
        camp: z.url(),
        gate: z.url(),
      }),
    }),
    docs: z.object({ infection: file, medical: file }),
  }),
  contact: z.object({
    phone: z.string().min(1),
    email: z.email(),
    chair: z.object({ name: z.string().min(1), phone: z.string().min(1) }),
    address: z.array(z.string().min(1)).min(1),
    social: z.object({ facebook: z.url(), instagram: z.url() }),
  }),
  sponsors: z.array(
    z.object({
      src: file,
      alt: z.string().min(1),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    }),
  ),
});
