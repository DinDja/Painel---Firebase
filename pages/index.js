import { useEffect, useState, useMemo } from "react";
import {
  Container,
  Table,
  Button,
  Form,
  InputGroup,
  Pagination,
  Dropdown,
  Alert,
  Spinner,
  Tabs,
  Tab,
  Card,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import { FaSearch, FaFilter } from "react-icons/fa";
import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";

function MessageBox({ message, type, onConfirm, onCancel, onClose }) {
  if (!message) return null;

  return (
    <div
      className="modal d-block"
      style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
      onClick={onClose}
      tabIndex="-1"
      role="dialog"
    >
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-body text-center p-4">
            <p className="mb-4">{message}</p>
            <div className="d-flex justify-content-center gap-3">
              {type === "confirm" ? (
                <>
                  <Button variant="primary" onClick={onConfirm}>
                    Confirmar
                  </Button>
                  <Button variant="danger" onClick={onCancel}>
                    Cancelar
                  </Button>
                </>
              ) : (
                <Button variant="primary" onClick={onClose}>
                  OK
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UsersPanel() {
  const [allUsers, setAllUsers] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterProvider, setFilterProvider] = useState("Todos");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState("alert");
  const [pendingAction, setPendingAction] = useState(null);

  const itemsPerPage = 10;

  useEffect(() => {
    setLoading(true);
    // Simulação da chamada de API
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/users");
        if (!res.ok) {
          throw new Error("Erro ao buscar usuários");
        }
        const data = await res.json();
        setAllUsers(data);
        setUsers(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Não foi possível carregar os usuários.");
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const providerOptions = useMemo(() => {
    const providers = new Set();
    allUsers.forEach((user) => {
      user.providers.forEach((provider) => providers.add(provider.providerId));
    });
    return ["Todos", ...Array.from(providers)];
  }, [allUsers]);

  const providerDataForChart = useMemo(() => {
    const counts = allUsers.reduce((acc, user) => {
      user.providers.forEach((provider) => {
        acc[provider.providerId] = (acc[provider.providerId] || 0) + 1;
      });
      return acc;
    }, {});
    return Object.keys(counts).map((provider) => ({
      name: provider,
      value: counts[provider],
    }));
  }, [allUsers]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleFilter = (provider) => {
    setFilterProvider(provider);
    setCurrentPage(1);
  };

  const filteredAndSearchedUsers = useMemo(() => {
    let filteredUsers = allUsers;

    if (filterProvider !== "Todos") {
      filteredUsers = filteredUsers.filter((user) =>
        user.providers.some((p) => p.providerId === filterProvider)
      );
    }

    if (searchTerm) {
      filteredUsers = filteredUsers.filter(
        (user) =>
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.uid.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setUsers(filteredUsers);
    return filteredUsers;
  }, [allUsers, searchTerm, filterProvider]);

  const totalPages = Math.ceil(users.length / itemsPerPage);

  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return users.slice(startIndex, startIndex + itemsPerPage);
  }, [users, currentPage]);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const maxPagesToShow = 5;
  const half = Math.floor(maxPagesToShow / 2);

  let startPage = Math.max(currentPage - half, 1);
  let endPage = startPage + maxPagesToShow - 1;

  if (endPage > totalPages) {
    endPage = totalPages;
    startPage = Math.max(endPage - maxPagesToShow + 1, 1);
  }

  const unlink = async (uid, providerId) => {
    setMessage(
      `Tem certeza que deseja desvincular o provedor ${providerId} do usuário ${uid}?`
    );
    setMessageType("confirm");
    setPendingAction(() => async () => {
      try {
        const res = await fetch("/api/users/unlink", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid, providerId }),
        });
        if (!res.ok) {
          throw new Error("Erro ao desvincular o provedor.");
        }
        setMessage(`Provedor ${providerId} desvinculado de ${uid}`);
        setMessageType("alert");
        location.reload();
      } catch (err) {
        setMessage("Erro ao desvincular o provedor: " + err.message);
        setMessageType("alert");
        console.error(err);
      } finally {
        setPendingAction(null);
      }
    });
  };

  const handleMessageConfirm = () => {
    if (pendingAction) {
      pendingAction();
    }
    setMessage(null);
  };

  const handleMessageCancel = () => {
    setMessage(null);
    setPendingAction(null);
  };

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#A28DFF"];

  return (
    <>
      <MessageBox
        message={message}
        type={messageType}
        onConfirm={handleMessageConfirm}
        onCancel={handleMessageCancel}
        onClose={handleMessageCancel}
      />
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4">
        <InputGroup className="mb-3 mb-md-0 me-md-3">
          <InputGroup.Text>
            <FaSearch />
          </InputGroup.Text>
          <Form.Control
            type="text"
            placeholder="Pesquisar por email ou UID"
            value={searchTerm}
            onChange={handleSearch}
          />
        </InputGroup>
        <Dropdown className="w-100 w-md-auto">
          <Dropdown.Toggle variant="outline-secondary" className="w-100">
            <FaFilter className="me-2" />
            Filtrar: {filterProvider}
          </Dropdown.Toggle>
          <Dropdown.Menu>
            {providerOptions.map((provider) => (
              <Dropdown.Item
                key={provider}
                onClick={() => handleFilter(provider)}
                active={filterProvider === provider}
              >
                {provider}
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown>
      </div>

      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-primary text-white">
          Gráfico de Provedores de Usuários
        </Card.Header>
        <Card.Body className="d-flex justify-content-center align-items-center">
          {providerDataForChart.length > 0 ? (
            <PieChart width={400} height={300}>
              <Pie
                data={providerDataForChart}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                label
              >
                {providerDataForChart.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          ) : (
            <div className="text-center text-muted py-4">
              Nenhum dado de provedor disponível.
            </div>
          )}
        </Card.Body>
      </Card>

      {loading && (
        <div className="text-center my-5">
          <Spinner animation="border" role="status" variant="primary" />
          <p className="mt-2 text-muted">Carregando usuários...</p>
        </div>
      )}

      {error && (
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
      )}

      {!loading && !error && (
        <>
          <Table striped bordered hover responsive className="shadow-sm">
            <thead className="table-dark">
              <tr>
                <th>Email</th>
                <th>UID</th>
                <th>Provedores</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((u) => (
                  <tr key={u.uid}>
                    <td>{u.email}</td>
                    <td>{u.uid}</td>
                    <td>
                      {u.providers.map((p) => (
                        <div
                          key={p.providerId}
                          className="d-flex justify-content-between align-items-center mb-1 border-bottom pb-1"
                        >
                          <span>
                            <strong>{p.providerId}</strong> ({p.email})
                          </span>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => unlink(u.uid, p.providerId)}
                          >
                            Desvincular
                          </Button>
                        </div>
                      ))}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="text-center text-muted py-4">
                    Nenhum usuário encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>

          {users.length > itemsPerPage && (
            <div className="d-flex justify-content-center mt-4">
              <Pagination>
                <Pagination.Prev
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                />

                {Array.from(
                  { length: endPage - startPage + 1 },
                  (_, i) => startPage + i
                ).map((page) => (
                  <Pagination.Item
                    key={page}
                    active={page === currentPage}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Pagination.Item>
                ))}

                <Pagination.Next
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                />
              </Pagination>
            </div>
          )}
        </>
      )}
    </>
  );
}

function AdminsPanel() {
  const [admins, setAdmins] = useState([]);
  const [form, setForm] = useState({ uid: "", email: "", roles: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState("alert");
  const [pendingAction, setPendingAction] = useState(null);

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admins");
      if (!res.ok) {
        throw new Error("Erro ao buscar admins");
      }
      const data = await res.json();
      setAdmins(data);
    } catch (err) {
      console.error(err);
      setError("Não foi possível carregar os admins.");
    } finally {
      setLoading(false);
    }
  };

  const addAdmin = async () => {
    if (!form.uid || !form.email) {
      setMessage("UID e email são obrigatórios.");
      setMessageType("alert");
      return;
    }
    setMessage("Deseja realmente adicionar este admin?");
    setMessageType("confirm");
    setPendingAction(() => async () => {
      try {
        const res = await fetch("/api/admins", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Erro ao adicionar admin");
        }
        setMessage("Admin adicionado com sucesso!");
        setMessageType("alert");
        setForm({ uid: "", email: "", roles: {} });
        fetchAdmins();
      } catch (err) {
        setMessage(err.message);
        setMessageType("alert");
        console.error(err);
      } finally {
        setPendingAction(null);
      }
    });
  };

  const removeAdmin = (uid) => {
    setMessage(`Tem certeza que deseja remover o admin ${uid}?`);
    setMessageType("confirm");
    setPendingAction(() => async () => {
      try {
        const res = await fetch(`/api/admins/${uid}`, { method: "DELETE" });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Erro ao remover admin");
        }
        setMessage("Admin removido com sucesso!");
        setMessageType("alert");
        fetchAdmins();
      } catch (err) {
        setMessage(err.message);
        setMessageType("alert");
        console.error(err);
      } finally {
        setPendingAction(null);
      }
    });
  };

  const toggleRole = (role) => {
    setForm((prev) => ({
      ...prev,
      roles: { ...prev.roles, [role]: !prev.roles?.[role] },
    }));
  };

  const handleMessageConfirm = () => {
    if (pendingAction) {
      pendingAction();
    }
    setMessage(null);
  };

  const handleMessageCancel = () => {
    setMessage(null);
    setPendingAction(null);
  };

  const rolesDataForChart = useMemo(() => {
    const roleCounts = admins.reduce((acc, admin) => {
      Object.keys(admin).forEach((key) => {
        if (key.startsWith("isAdmin") && admin[key]) {
          acc[key] = (acc[key] || 0) + 1;
        }
      });
      return acc;
    }, {});
    return Object.keys(roleCounts).map((role) => ({
      name: role,
      count: roleCounts[role],
    }));
  }, [admins]);

  return (
    <>
      <MessageBox
        message={message}
        type={messageType}
        onConfirm={handleMessageConfirm}
        onCancel={handleMessageCancel}
        onClose={handleMessageCancel}
      />

      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-primary text-white">
          Gráfico de Cargos de Admins
        </Card.Header>
        <Card.Body className="d-flex justify-content-center align-items-center">
          {rolesDataForChart.length > 0 ? (
            <BarChart width={500} height={300} data={rolesDataForChart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#8884d8" />
            </BarChart>
          ) : (
            <div className="text-center text-muted py-4">
              Nenhum dado de cargo disponível.
            </div>
          )}
        </Card.Body>
      </Card>

      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-primary text-white">
          Adicionar Novo Admin
        </Card.Header>
        <Card.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>UID</Form.Label>
              <Form.Control
                type="text"
                placeholder="UID do usuário"
                value={form.uid}
                onChange={(e) => setForm({ ...form, uid: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="Email do usuário"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Cargos</Form.Label>
              <div className="d-flex flex-wrap gap-3">
                <Form.Check
                  type="checkbox"
                  label="isAdminPED"
                  checked={form.roles.isAdminPED || false}
                  onChange={() => toggleRole("isAdminPED")}
                />
                <Form.Check
                  type="checkbox"
                  label="isAdminSystem"
                  checked={form.roles.isAdminSystem || false}
                  onChange={() => toggleRole("isAdminSystem")}
                />
                <Form.Check
                  type="checkbox"
                  label="isAdmin2"
                  checked={form.roles.isAdmin2 || false}
                  onChange={() => toggleRole("isAdmin2")}
                />
                <Form.Check
                  type="checkbox"
                  label="isAdminCAP"
                  checked={form.roles.isAdminCAP || false}
                  onChange={() => toggleRole("isAdminCAP")}
                />
              </div>
            </Form.Group>
            <Button variant="primary" onClick={addAdmin}>
              Adicionar Admin
            </Button>
          </Form>
        </Card.Body>
      </Card>

      <h2 className="mt-5 mb-4 text-center text-primary fw-bold">
        Admins Atuais
      </h2>

      {loading && (
        <div className="text-center my-5">
          <Spinner animation="border" role="status" variant="primary" />
          <p className="mt-2 text-muted">Carregando admins...</p>
        </div>
      )}

      {error && (
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
      )}

      {!loading && !error && (
        <Table striped bordered hover responsive className="shadow-sm">
          <thead className="table-dark">
            <tr>
              <th>Email</th>
              <th>UID</th>
              <th>Cargos</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {admins.length > 0 ? (
              admins.map((a) => (
                <tr key={a.id}>
                  <td>{a.email}</td>
                  <td>{a.id}</td>
                  <td>
                    {Object.keys(a)
                      .filter((k) => k.startsWith("isAdmin") && a[k])
                      .join(", ")}
                  </td>
                  <td>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => removeAdmin(a.id)}
                    >
                      Remover
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center text-muted py-4">
                  Nenhum admin encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      )}
    </>
  );
}

function CollectionsPanel() {
  const [collectionName, setCollectionName] = useState("");
  const [docId, setDocId] = useState("");
  const [docData, setDocData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editFields, setEditFields] = useState([]);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState("alert");
  const [pendingAction, setPendingAction] = useState(null);
  const [searchHistory, setSearchHistory] = useState([]);

  const handleSearch = async () => {
    if (!collectionName || !docId) {
      setMessage(
        "Por favor, selecione uma coleção e digite um ID de documento."
      );
      setMessageType("alert");
      return;
    }

    setLoading(true);
    setError(null);
    setDocData(null);
    setEditFields([]);

    try {
      const res = await fetch(`/api/firestore/${collectionName}/${docId}`);
      if (!res.ok) {
        throw new Error("Documento não encontrado ou erro na busca.");
      }
      const data = await res.json();
      setDocData(data);
      const fields = Object.keys(data).map((key) => ({
        key,
        value: JSON.stringify(data[key], null, 2),
      }));
      setEditFields(fields);

      const newHistory = [...searchHistory, { collectionName, docId }];
      setSearchHistory(newHistory.slice(-10)); // Mantém as últimas 10 buscas
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddField = () => {
    setEditFields([...editFields, { key: "", value: "" }]);
  };

  const handleUpdateField = (index, key, value) => {
    const newFields = [...editFields];
    newFields[index] = { key, value };
    setEditFields(newFields);
  };

  const handleRemoveField = (index) => {
    const newFields = [...editFields];
    newFields.splice(index, 1);
    setEditFields(newFields);
  };

  const handleSave = async () => {
    if (!collectionName || !docId) {
      setMessage(
        "Por favor, selecione uma coleção e digite um ID de documento."
      );
      setMessageType("alert");
      return;
    }

    const updates = {};
    let isValid = true;
    editFields.forEach((field) => {
      if (!field.key) {
        isValid = false;
        return;
      }
      try {
        updates[field.key] = JSON.parse(field.value);
      } catch (e) {
        updates[field.key] = field.value;
      }
    });

    if (!isValid) {
      setMessage("Nomes de campo não podem ser vazios.");
      setMessageType("alert");
      return;
    }

    setMessage("Deseja realmente salvar as alterações?");
    setMessageType("confirm");
    setPendingAction(() => async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/firestore/${collectionName}/${docId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
        if (!res.ok) {
          throw new Error("Erro ao salvar as alterações.");
        }
        setMessage("Documento atualizado com sucesso!");
        setMessageType("alert");
        handleSearch();
      } catch (err) {
        setMessage("Erro ao salvar: " + err.message);
        setMessageType("alert");
        console.error(err);
      } finally {
        setLoading(false);
        setPendingAction(null);
      }
    });
  };

  const handleMessageConfirm = () => {
    if (pendingAction) {
      pendingAction();
    }
    setMessage(null);
  };

  const handleMessageCancel = () => {
    setMessage(null);
    setPendingAction(null);
  };

  const collections = ["professores", "admins"];

  const historyDataForChart = useMemo(() => {
    return searchHistory.map((item, index) => ({
      name: `${item.collectionName}/${item.docId}`,
      searches: index + 1,
    }));
  }, [searchHistory]);

  return (
    <>
      <MessageBox
        message={message}
        type={messageType}
        onConfirm={handleMessageConfirm}
        onCancel={handleMessageCancel}
        onClose={handleMessageCancel}
      />

      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-primary text-white">
          Gráfico de Histórico de Buscas
        </Card.Header>
        <Card.Body className="d-flex justify-content-center align-items-center">
          {historyDataForChart.length > 0 ? (
            <LineChart width={500} height={300} data={historyDataForChart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="searches"
                stroke="#8884d8"
                activeDot={{ r: 8 }}
              />
            </LineChart>
          ) : (
            <div className="text-center text-muted py-4">
              Nenhum histórico de busca.
            </div>
          )}
        </Card.Body>
      </Card>

      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-primary text-white">
          Buscar e Editar Documento
        </Card.Header>
        <Card.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Coleção</Form.Label>
              <Form.Control
                as="select"
                value={collectionName}
                onChange={(e) => setCollectionName(e.target.value)}
              >
                <option value="">Selecione uma coleção</option>
                {collections.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>ID do Documento ou UID</Form.Label>
              <InputGroup>
                <Form.Control
                  type="text"
                  placeholder="ID do Documento ou UID"
                  value={docId}
                  onChange={(e) => setDocId(e.target.value)}
                />
                <Button variant="primary" onClick={handleSearch}>
                  <FaSearch className="me-2" />
                  Buscar
                </Button>
              </InputGroup>
            </Form.Group>
          </Form>
        </Card.Body>
      </Card>

      {loading && (
        <div className="text-center my-5">
          <Spinner animation="border" role="status" variant="primary" />
          <p className="mt-2 text-muted">Carregando...</p>
        </div>
      )}

      {error && (
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
      )}

      {docData && (
        <Card className="shadow-sm">
          <Card.Header className="bg-secondary text-white">
            Detalhes do Documento
          </Card.Header>
          <Card.Body>
            <pre className="bg-light p-3 rounded">
              {JSON.stringify(docData, null, 2)}
            </pre>
            <hr />
            <h5 className="mb-3">Editar Campos</h5>
            <Form>
              {editFields.map((field, index) => (
                <div key={index} className="d-flex align-items-center mb-2">
                  <Form.Control
                    type="text"
                    placeholder="Nome do Campo"
                    value={field.key}
                    onChange={(e) =>
                      handleUpdateField(index, e.target.value, field.value)
                    }
                    className="me-2"
                  />
                  <Form.Control
                    type="text"
                    placeholder="Valor (JSON)"
                    value={field.value}
                    onChange={(e) =>
                      handleUpdateField(index, field.key, e.target.value)
                    }
                    className="me-2"
                  />
                  <Button
                    variant="danger"
                    onClick={() => handleRemoveField(index)}
                  >
                    Remover
                  </Button>
                </div>
              ))}
              <Button
                variant="secondary"
                onClick={handleAddField}
                className="my-3"
              >
                Adicionar Campo
              </Button>
              <Button variant="success" onClick={handleSave} className="w-100">
                Salvar Alterações
              </Button>
            </Form>
          </Card.Body>
        </Card>
      )}
    </>
  );
}

function MailPanel() {
  const [subject, setSubject] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [recipients, setRecipients] = useState("");
  const [sendToAll, setSendToAll] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState("alert");
  const [pendingAction, setPendingAction] = useState(null);
  const [mailHistory, setMailHistory] = useState([]);

  // Adicionado para a lista de usuários
  const [allUsers, setAllUsers] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterProvider, setFilterProvider] = useState("Todos");
  const [currentPage, setCurrentPage] = useState(1);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState(null);
  const [selectedRecipients, setSelectedRecipients] = useState([]);

  const itemsPerPage = 10;

  useEffect(() => {
    setUsersLoading(true);
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/users");
        if (!res.ok) {
          throw new Error("Erro ao buscar usuários");
        }
        const data = await res.json();
        setAllUsers(data);
        setUsers(data);
        setUsersLoading(false);
      } catch (err) {
        console.error(err);
        setUsersError("Não foi possível carregar os usuários.");
        setUsersLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const providerOptions = useMemo(() => {
    const providers = new Set();
    allUsers.forEach((user) => {
      user.providers.forEach((provider) => providers.add(provider.providerId));
    });
    return ["Todos", ...Array.from(providers)];
  }, [allUsers]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleFilter = (provider) => {
    setFilterProvider(provider);
    setCurrentPage(1);
  };

  const filteredAndSearchedUsers = useMemo(() => {
    let filteredUsers = allUsers;

    if (filterProvider !== "Todos") {
      filteredUsers = filteredUsers.filter((user) =>
        user.providers.some((p) => p.providerId === filterProvider)
      );
    }

    if (searchTerm) {
      filteredUsers = filteredUsers.filter(
        (user) =>
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.uid.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setUsers(filteredUsers);
    return filteredUsers;
  }, [allUsers, searchTerm, filterProvider]);

  const totalPages = Math.ceil(users.length / itemsPerPage);

  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return users.slice(startIndex, startIndex + itemsPerPage);
  }, [users, currentPage]);

  const handleRecipientToggle = (uid) => {
    setSelectedRecipients((prev) => {
      if (prev.includes(uid)) {
        return prev.filter((id) => id !== uid);
      } else {
        return [...prev, uid];
      }
    });
  };

  const handleSelectAllOnPage = () => {
    const allUidsOnPage = paginatedUsers.map((user) => user.uid);
    setSelectedRecipients((prev) => {
      const uniqueRecipients = new Set([...prev, ...allUidsOnPage]);
      return Array.from(uniqueRecipients);
    });
  };

  const handleClearSelection = () => {
    setSelectedRecipients([]);
  };

  const handleSendMail = async () => {
    if (!subject || !messageBody) {
      setMessage("Assunto e mensagem são obrigatórios.");
      setMessageType("alert");
      return;
    }

    let recipientPayload;
    if (sendToAll) {
      recipientPayload = "all";
    } else {
      if (selectedRecipients.length === 0) {
        setMessage("Por favor, selecione pelo menos um destinatário.");
        setMessageType("alert");
        return;
      }
      recipientPayload = selectedRecipients;
    }

    setMessage("Deseja realmente enviar este e-mail?");
    setMessageType("confirm");
    setPendingAction(() => async () => {
      setLoading(true);
      setError(null);
      try {
        const payload = {
          subject,
          message: messageBody,
          recipients: recipientPayload,
        };
        const res = await fetch("/api/mail/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Erro ao enviar e-mail.");
        }
        setMessage("E-mail(s) enviado(s) com sucesso!");
        setMessageType("alert");
        setSubject("");
        setMessageBody("");
        setRecipients("");
        setSelectedRecipients([]); // Limpa a seleção
        setMailHistory((prevHistory) => [
          ...prevHistory,
          {
            date: new Date().toLocaleTimeString(),
            recipients:
              recipientPayload === "all" ? "all" : recipientPayload.length,
          },
        ]);
      } catch (err) {
        setMessage("Erro ao enviar: " + err.message);
        setMessageType("alert");
        console.error(err);
      } finally {
        setLoading(false);
        setPendingAction(null);
      }
    });
  };

  const handleMessageConfirm = () => {
    if (pendingAction) {
      pendingAction();
    }
    setMessage(null);
  };

  const handleMessageCancel = () => {
    setMessage(null);
    setPendingAction(null);
  };

  const mailDataForChart = useMemo(() => {
    return mailHistory.map((item, index) => ({
      name: `Envio ${index + 1}`,
      recipients: item.recipients,
    }));
  }, [mailHistory]);

  const maxPagesToShow = 5;
  const half = Math.floor(maxPagesToShow / 2);
  let startPage = Math.max(currentPage - half, 1);
  let endPage = startPage + maxPagesToShow - 1;
  if (endPage > totalPages) {
    endPage = totalPages;
    startPage = Math.max(endPage - maxPagesToShow + 1, 1);
  }

  return (
    <>
      <MessageBox
        message={message}
        type={messageType}
        onConfirm={handleMessageConfirm}
        onCancel={handleMessageCancel}
        onClose={handleMessageCancel}
      />

      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-primary text-white">
          Gráfico de Histórico de E-mails
        </Card.Header>
        <Card.Body className="d-flex justify-content-center align-items-center">
          {mailDataForChart.length > 0 ? (
            <AreaChart
              width={500}
              height={300}
              data={mailDataForChart}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="recipients"
                stroke="#8884d8"
                fill="#8884d8"
              />
            </AreaChart>
          ) : (
            <div className="text-center text-muted py-4">
              Nenhum e-mail enviado.
            </div>
          )}
        </Card.Body>
      </Card>

      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-primary text-white">
          Enviar E-mail
        </Card.Header>
        <Card.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Assunto</Form.Label>
              <Form.Control
                type="text"
                placeholder="Assunto do e-mail"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Mensagem</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                placeholder="Corpo da mensagem"
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
              />
            </Form.Group>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <Form.Group>
                <Form.Check
                  type="switch"
                  id="sendToAllSwitch"
                  label="Enviar para todos os usuários"
                  checked={sendToAll}
                  onChange={(e) => setSendToAll(e.target.checked)}
                />
              </Form.Group>
              {!sendToAll && selectedRecipients.length > 0 && (
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={handleClearSelection}
                >
                  Limpar Seleção ({selectedRecipients.length})
                </Button>
              )}
            </div>

            <h5 className="mt-4 mb-3">
              {sendToAll
                ? "Destinatários: Todos os usuários"
                : `Destinatários Selecionados: ${selectedRecipients.length}`}
            </h5>

            <hr />

            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4">
              <InputGroup className="mb-3 mb-md-0 me-md-3">
                <InputGroup.Text>
                  <FaSearch />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Pesquisar por email ou UID"
                  value={searchTerm}
                  onChange={handleSearch}
                  disabled={sendToAll}
                />
              </InputGroup>
              <Dropdown className="w-100 w-md-auto">
                <Dropdown.Toggle
                  variant="outline-secondary"
                  className="w-100"
                  disabled={sendToAll}
                >
                  <FaFilter className="me-2" />
                  Filtrar: {filterProvider}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  {providerOptions.map((provider) => (
                    <Dropdown.Item
                      key={provider}
                      onClick={() => handleFilter(provider)}
                      active={filterProvider === provider}
                    >
                      {provider}
                    </Dropdown.Item>
                  ))}
                </Dropdown.Menu>
              </Dropdown>
            </div>

            {usersLoading && (
              <div className="text-center my-5">
                <Spinner animation="border" role="status" variant="primary" />
                <p className="mt-2 text-muted">Carregando usuários...</p>
              </div>
            )}

            {usersError && (
              <Alert variant="danger" className="text-center">
                {usersError}
              </Alert>
            )}

            {!usersLoading && !usersError && (
              <>
                <Table striped bordered hover responsive className="shadow-sm">
                  <thead className="table-dark">
                    <tr>
                      <th style={{ width: "5%" }}>
                        <Button
                          variant="link"
                          size="sm"
                          onClick={handleSelectAllOnPage}
                          disabled={sendToAll}
                          className="p-0 text-white"
                        >
                          Selecionar
                        </Button>
                      </th>
                      <th>Email</th>
                      <th>UID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedUsers.length > 0 ? (
                      paginatedUsers.map((u) => (
                        <tr key={u.uid}>
                          <td>
                            <Form.Check
                              type="checkbox"
                              checked={selectedRecipients.includes(u.uid)}
                              onChange={() => handleRecipientToggle(u.uid)}
                              disabled={sendToAll}
                            />
                          </td>
                          <td>{u.email}</td>
                          <td>{u.uid}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="text-center text-muted py-4">
                          Nenhum usuário encontrado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>
                {users.length > itemsPerPage && (
                  <div className="d-flex justify-content-center mt-4">
                    <Pagination>
                      <Pagination.Prev
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                      />
                      {Array.from(
                        { length: endPage - startPage + 1 },
                        (_, i) => startPage + i
                      ).map((page) => (
                        <Pagination.Item
                          key={page}
                          active={page === currentPage}
                          onClick={() => setCurrentPage(page)}
                        >
                          {page}
                        </Pagination.Item>
                      ))}
                      <Pagination.Next
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      />
                    </Pagination>
                  </div>
                )}
              </>
            )}

            <Button
              variant="success"
              onClick={handleSendMail}
              className="w-100 mt-4"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Enviando...
                </>
              ) : (
                "Enviar E-mail"
              )}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </>
  );
}

export default function Home() {
  const [key, setKey] = useState("users");

  return (
    <Container
      className="my-5"
      style={{
        backgroundImage: 'url("/BG-GM.png")',
        backgroundSize: "cover",
        minHeight: "100vh",
        padding: "20px",
        borderRadius: "8px",
      }}
    >
      <h1 className="mb-4 text-center text-primary fw-bold">
        Painel de Administração
      </h1>
      <Tabs
        id="admin-tabs"
        activeKey={key}
        onSelect={(k) => setKey(k)}
        className="mb-3 shadow-sm"
      >
        <Tab eventKey="users" title="Usuários">
          <UsersPanel />
        </Tab>
        <Tab eventKey="admins" title="Admins">
          <AdminsPanel />
        </Tab>
        <Tab eventKey="collections" title="Coleções">
          <CollectionsPanel />
        </Tab>
        <Tab eventKey="mail" title="Mailing">
          <MailPanel />
        </Tab>
      </Tabs>
    </Container>
  );
}
