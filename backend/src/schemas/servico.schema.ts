import { z } from 'zod';
import { StatusServico } from '@prisma/client';
import { MSG007 } from '../utils/constants';

export const createServicoSchema = z.object({
  body: z.object({
    titulo: z.string().min(3, MSG007),
    descricao: z.string().min(5, MSG007),
    categoria: z.string().min(2, MSG007),
    orcamento_base: z.number({ invalid_type_error: MSG007 }).positive(MSG007),
    aceita_permuta: z.boolean().optional()
  })
});

export const updateServicoSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID inválido')
  }),
  body: z.object({
    titulo: z.string().optional(),
    descricao: z.string().optional(),
    categoria: z.string().optional(),
    orcamento_base: z.number().positive().optional(),
    aceita_permuta: z.boolean().optional()
  })
});

export const changeStatusServicoSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID inválido')
  }),
  body: z.object({
    status: z.nativeEnum(StatusServico, { required_error: 'Status inválido.' })
  })
});
