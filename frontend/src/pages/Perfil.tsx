import { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Row, Col, Alert, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';

export const Perfil = () => {
  const { user, updateUser, signOut } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: 'success' | 'danger', texto: string } | null>(null);

  const [passwordData, setPasswordData] = useState({
    senhaAtual: '',
    novaSenha: '',
    confirmarSenha: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ tipo: 'success' | 'danger', texto: string } | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        nome: user.nome || '',
        email: user.email || '',
        telefone: user.telefone || ''
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMensagem(null);

    try {
      const res = await api.put('/usuarios/me', formData);
      updateUser(res.data.data);
      setMensagem({ tipo: 'success', texto: 'Perfil atualizado com sucesso!' });
    } catch (error: any) {
      setMensagem({ 
        tipo: 'danger', 
        texto: error.response?.data?.message || 'Erro ao atualizar o perfil. Tente novamente.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (passwordData.novaSenha.length < 8) {
      setPasswordMsg({ tipo: 'danger', texto: 'A nova senha deve conter pelo menos 8 caracteres.' });
      return;
    }

    if (passwordData.novaSenha !== passwordData.confirmarSenha) {
      setPasswordMsg({ tipo: 'danger', texto: 'A confirmação de senha não confere com a nova senha.' });
      return;
    }

    setPasswordLoading(true);
    try {
      await api.patch('/usuarios/me/password', {
        senhaAtual: passwordData.senhaAtual,
        novaSenha: passwordData.novaSenha
      });
      setPasswordMsg({ tipo: 'success', texto: 'Senha alterada com sucesso!' });
      setPasswordData({ senhaAtual: '', novaSenha: '', confirmarSenha: '' });
    } catch (error: any) {
      setPasswordMsg({
        tipo: 'danger',
        texto: error.response?.data?.message || 'Erro ao alterar a senha. Tente novamente.'
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError('');
    setDeleteLoading(true);

    try {
      await api.delete('/usuarios/me', { data: { senha: deletePassword } });
      signOut();
      navigate('/login');
    } catch (error: any) {
      setDeleteError(
        error.response?.data?.message || 'Não foi possível excluir a conta. Verifique sua senha.'
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="hl-fade-in py-4">
      <Container style={{ maxWidth: '800px' }}>
        <div className="d-flex align-items-center mb-4">
          <i className="bi bi-person-circle fs-1 me-3 text-secondary"></i>
          <div>
            <h2 className="mb-0" style={{ color: 'var(--hl-pine-900)' }}>Meu Perfil</h2>
            <p className="text-muted mb-0">Atualize suas informações pessoais</p>
          </div>
        </div>

        {mensagem && (
          <Alert variant={mensagem.tipo} dismissible onClose={() => setMensagem(null)}>
            {mensagem.texto}
          </Alert>
        )}

        <Card className="border-0 shadow-sm" style={{ borderRadius: 'var(--hl-radius)' }}>
          <Card.Body className="p-4 p-md-5">
            <Form onSubmit={handleSubmit}>
              <Row className="mb-3">
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Nome Completo</Form.Label>
                    <Form.Control 
                      type="text" 
                      name="nome"
                      value={formData.nome}
                      onChange={handleChange}
                      placeholder="Seu nome"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>E-mail</Form.Label>
                    <Form.Control 
                      type="email" 
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="seu@email.com"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Telefone / WhatsApp</Form.Label>
                    <Form.Control 
                      type="text" 
                      name="telefone"
                      value={formData.telefone}
                      onChange={handleChange}
                      placeholder="(11) 99999-9999"
                    />
                  </Form.Group>
                </Col>
              </Row>
              
              <Row className="mt-4">
                <Col className="d-flex justify-content-end">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={loading}
                    className="px-4"
                  >
                    {loading ? (
                      <><i className="bi bi-arrow-repeat me-2"></i>Salvando...</>
                    ) : (
                      <><i className="bi bi-save me-2"></i>Salvar Alterações</>
                    )}
                  </Button>
                </Col>
              </Row>
            </Form>
          </Card.Body>
        </Card>

        {/* Alterar Senha */}
        <Card className="border-0 shadow-sm mt-4" style={{ borderRadius: 'var(--hl-radius)' }}>
          <Card.Body className="p-4 p-md-5">
            <h5 className="mb-1" style={{ color: 'var(--hl-pine-900)' }}>
              <i className="bi bi-shield-lock me-2"></i>Alterar Senha
            </h5>
            <p className="text-muted small mb-4">
              Informe sua senha atual e escolha uma nova senha com no mínimo 8 caracteres.
            </p>

            {passwordMsg && (
              <Alert variant={passwordMsg.tipo} dismissible onClose={() => setPasswordMsg(null)}>
                {passwordMsg.texto}
              </Alert>
            )}

            <Form onSubmit={handlePasswordSubmit}>
              <Row className="mb-3">
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Senha Atual</Form.Label>
                    <Form.Control
                      type="password"
                      value={passwordData.senhaAtual}
                      onChange={(e) => setPasswordData({ ...passwordData, senhaAtual: e.target.value })}
                      placeholder="Digite sua senha atual"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Nova Senha</Form.Label>
                    <Form.Control
                      type="password"
                      value={passwordData.novaSenha}
                      onChange={(e) => setPasswordData({ ...passwordData, novaSenha: e.target.value })}
                      placeholder="Mínimo 8 caracteres"
                      minLength={8}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Confirmar Nova Senha</Form.Label>
                    <Form.Control
                      type="password"
                      value={passwordData.confirmarSenha}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmarSenha: e.target.value })}
                      placeholder="Repita a nova senha"
                      minLength={8}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-flex justify-content-end mt-4">
                <Button variant="outline-primary" type="submit" disabled={passwordLoading} className="px-4">
                  {passwordLoading ? (
                    <><i className="bi bi-arrow-repeat me-2"></i>Alterando...</>
                  ) : (
                    <><i className="bi bi-key me-2"></i>Alterar Senha</>
                  )}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>

        {/* Excluir Conta */}
        <Card className="border border-danger-subtle shadow-sm mt-4" style={{ borderRadius: 'var(--hl-radius)' }}>
          <Card.Body className="p-4 p-md-5 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div>
              <h5 className="text-danger mb-1">
                <i className="bi bi-exclamation-triangle me-2"></i>Excluir Conta
              </h5>
              <p className="text-muted small mb-0">
                Esta ação é permanente e removerá seu perfil, serviços, propostas e avaliações.
              </p>
            </div>
            <Button
              variant="outline-danger"
              onClick={() => {
                setDeletePassword('');
                setDeleteError('');
                setShowDeleteModal(true);
              }}
            >
              <i className="bi bi-trash me-2"></i>Excluir Conta
            </Button>
          </Card.Body>
        </Card>
      </Container>

      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="text-danger">Confirmar exclusão de conta</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleDeleteAccount}>
          <Modal.Body>
            <p className="small text-muted">
              Tem certeza que deseja excluir sua conta permanentemente? Digite sua senha para confirmar.
            </p>
            {deleteError && <Alert variant="danger" className="py-2">{deleteError}</Alert>}
            <Form.Group>
              <Form.Label>Sua Senha</Form.Label>
              <Form.Control
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Digite sua senha"
                required
                autoFocus
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)} disabled={deleteLoading}>
              Cancelar
            </Button>
            <Button variant="danger" type="submit" disabled={deleteLoading}>
              {deleteLoading ? 'Excluindo...' : 'Excluir permanentemente'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};
