import { z } from 'zod';
import { MSG017 } from '../utils/constants';

export const createAvaliacaoSchema = z.object({
  body: z.object({
    proposta_id: z.number().positive('Proposta ID inválido.'),
    estrelas: z.number().min(1, MSG017).max(5, MSG017),
    comentario: z.string().optional()
  })
});
