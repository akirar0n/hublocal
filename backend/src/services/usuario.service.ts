import { UsuarioRepository } from '../repositories/usuario.repository';
import { prisma } from '../repositories/prismaClient';
import { AppError } from '../utils/AppError';
import { Prisma, StatusProposta } from '@prisma/client';
import { MSG018 } from '../utils/constants';
import bcrypt from 'bcrypt';

const usuarioRepo = new UsuarioRepository();

export class UsuarioService {
  async updateProfile(userId: number, data: { nome?: string; email?: string; telefone?: string }) {
    const user = await usuarioRepo.findById(userId);
    if (!user) throw new AppError('Usuário não encontrado', 404, 'NOT_FOUND');

    if (data.email && data.email !== user.email) {
      const emailExists = await usuarioRepo.findByEmail(data.email);
      if (emailExists) throw new AppError('E-mail já está em uso', 400, 'BAD_REQUEST');
    }

    const updateData: Prisma.UsuarioUpdateInput = {};
    if (data.nome) updateData.nome = data.nome;
    if (data.email) updateData.email = data.email;
    if (data.telefone !== undefined) updateData.telefone = data.telefone;

    const updatedUser = await usuarioRepo.update(userId, updateData);
    
    const { senha_hash, cpf, ...safeUser } = updatedUser;
    
    return safeUser;
  }

  async changePassword(userId: number, senhaAtual: string, novaSenha: string) {
    const user = await usuarioRepo.findById(userId);
    if (!user) throw new AppError('Usuário não encontrado', 404, 'NOT_FOUND');

    const isMatch = await bcrypt.compare(senhaAtual, user.senha_hash);
    if (!isMatch) {
      throw new AppError('Senha atual incorreta.', 401, 'INVALID_PASSWORD');
    }

    const senha_hash = await bcrypt.hash(novaSenha, 10);
    await usuarioRepo.update(userId, { senha_hash });
  }

  async deleteAccount(userId: number, senha: string) {
    const user = await usuarioRepo.findById(userId);
    if (!user) throw new AppError('Usuário não encontrado', 404, 'NOT_FOUND');

    const isMatch = await bcrypt.compare(senha, user.senha_hash);
    if (!isMatch) {
      throw new AppError('Senha incorreta.', 401, 'INVALID_PASSWORD');
    }

    const activeProposals = await prisma.proposta.count({
      where: {
        OR: [{ cliente_id: userId }, { trabalhador_id: userId }],
        status: { in: [StatusProposta.ACEITA, StatusProposta.EM_ANDAMENTO] }
      }
    });

    if (activeProposals > 0) {
      throw new AppError(MSG018, 409, 'ACTIVE_PROPOSALS');
    }

    await usuarioRepo.delete(userId);
  }
}
