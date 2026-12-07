import { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Form, Modal } from 'react-bootstrap';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { AvaliacoesModal } from '../../components/AvaliacoesModal';

export const MeusServicos = () => {
  const { user } = useAuth();

  // Estado para abrir modal de avaliações do próprio trabalhador
  const [showAvaliacoesModal, setShowAvaliacoesModal] = useState(false);
  const [servicos, setServicos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [show, setShow] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [form, setForm] = useState({ titulo: '', descricao: '', categoria: '', orcamento_base: '', aceita_permuta: false });

  useEffect(() => {
    carregarServicos();
  }, [user]);

  const carregarServicos = async () => {
    try {
      setLoading(true);
      setErro(null);
      const res = await api.get('/servicos/meus');
      setServicos(res.data.data);
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || err.message || 'Não foi possível conectar ao servidor.';
      setErro(msg);
    } finally {
      setLoading(false);
    }
  };

  const salvar = async () => {
    if (!form.titulo.trim() || !form.categoria.trim() || !form.descricao.trim() || !form.orcamento_base || Number(form.orcamento_base) <= 0) {
      alert('Atenção! Dados obrigatórios não informados (orçamento, categoria ou descrição).');
      return;
    }

    setSalvando(true);
    try {
      await api.post('/servicos', {
        ...form,
        orcamento_base: Number(form.orcamento_base)
      });
      alert('Serviço publicado com sucesso!');
      setShow(false);
      setForm({ titulo: '', descricao: '', categoria: '', orcamento_base: '', aceita_permuta: false });
      carregarServicos();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Erro');
    } finally {
      setSalvando(false);
    }
  };

  const alternarStatus = async (s: any) => {
    try {
      const novo = s.status === 'ATIVO' ? 'PAUSADO' : 'ATIVO';
      await api.patch(`/servicos/${s.id}/status`, { status: novo });
      carregarServicos();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Erro ao alterar status. Verifique o console.');
      console.error(err);
    }
  };

  const excluir = async (id: number) => {
    if (confirm('Deseja excluir?')) {
      await api.delete(`/servicos/${id}`);
      carregarServicos();
    }
  }

  return (
    <div className="hl-fade-in">
      <div className="hl-section-title">
        <div>
          <h2>Meus Serviços</h2>
          <p>Seu portfólio de serviços publicados no HubLocal.</p>
        </div>
        <Button variant="primary" onClick={() => setShow(true)} className="me-2">
          <i className="bi bi-plus-lg me-1" /> Novo Serviço
        </Button>
        <Button variant="primary" onClick={() => setShowAvaliacoesModal(true)}>
          <i className="bi bi-star-fill me-1" /> Ver Avaliações
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-5 text-muted">
          <div className="spinner-border spinner-border-sm me-2" role="status" />
          Carregando seus serviços...
        </div>
      ) : erro ? (
        <div className="hl-empty-state">
          <i className="bi bi-wifi-off d-block fs-3 mb-2 text-danger" />
          <h5 className="mb-1">Não foi possível carregar os serviços</h5>
          <p className="mb-3 small text-muted">{erro}</p>
          <Button variant="primary" size="sm" onClick={carregarServicos}>
            <i className="bi bi-arrow-clockwise me-1" /> Tentar Novamente
          </Button>
        </div>
      ) : (
        <Row>
          {servicos.map(s => (
            <Col md={4} key={s.id} className="mb-4">
              <Card className="border-0 h-100 hl-card-hover">
                <Card.Body className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="mb-0" style={{ fontSize: '1.05rem' }}>{s.titulo}</h5>
                    <span className={`hl-pill ${s.status === 'ATIVO' ? 'hl-pill--success' : 'hl-pill--secondary'}`}>
                      {s.status === 'ATIVO' ? 'Ativo' : 'Pausado'}
                    </span>
                  </div>
                  <p className="text-muted small mb-2">{s.categoria}</p>
                  <p className="small flex-grow-1">{s.descricao}</p>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <span className="hl-pill hl-pill--primary">R$ {s.orcamentoBase}</span>
                    {s.aceita_permuta && <span className="hl-pill hl-pill--warning">Permuta</span>}
                  </div>
                  <div className="d-flex gap-2 mt-auto">
                    <Button variant={s.status === 'ATIVO' ? 'outline-secondary' : 'outline-primary'} size="sm" className="flex-grow-1" onClick={() => alternarStatus(s)}>
                      {s.status === 'ATIVO' ? 'Pausar' : 'Ativar'}
                    </Button>
                    <Button variant="outline-danger" size="sm" onClick={() => excluir(s.id)}>
                      <i className="bi bi-trash3" />
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
          {servicos.length === 0 && (
            <Col xs={12}>
              <div className="hl-empty-state">
                <i className="bi bi-briefcase d-block" />
                <h5 className="mb-1">Nenhum serviço publicado ainda</h5>
                <p className="mb-3 small">Publique seu primeiro serviço para começar a receber propostas.</p>
                <Button variant="primary" size="sm" onClick={() => setShow(true)}>
                  <i className="bi bi-plus-lg me-1" /> Novo Serviço
                </Button>
              </div>
            </Col>
          )}
        </Row>
      )}

      <Modal show={show} onHide={() => setShow(false)} centered className="hl-modal">
        <Modal.Header closeButton><Modal.Title>Novo Serviço</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Título</Form.Label>
              <Form.Control value={form.titulo} onChange={e => setForm({...form, titulo: e.target.value})} placeholder="Ex: Instalação elétrica residencial" />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Categoria</Form.Label>
              <Form.Control value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})} placeholder="Ex: Eletricista" />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Orçamento Base (R$)</Form.Label>
              <Form.Control type="number" value={form.orcamento_base} onChange={e => setForm({...form, orcamento_base: e.target.value})} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Descrição</Form.Label>
              <Form.Control as="textarea" rows={3} value={form.descricao} onChange={e => setForm({...form, descricao: e.target.value})} />
            </Form.Group>
            <Form.Check type="checkbox" label="Aceita Permuta?" checked={form.aceita_permuta} onChange={e => setForm({...form, aceita_permuta: e.target.checked})} />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShow(false)}>Cancelar</Button>
          <Button variant="primary" onClick={salvar} disabled={salvando}>
            {salvando ? 'Publicando...' : 'Publicar Serviço'}
          </Button>
        </Modal.Footer>
      </Modal>

      <AvaliacoesModal
        show={showAvaliacoesModal}
        onHide={() => setShowAvaliacoesModal(false)}
        trabalhadorId={user?.id ?? null}
      />
    </div>
  );
};
