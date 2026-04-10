import React, { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";
import {
  User,
  Lock,
  Search,
  Trash2,
  Copy,
  Check,
  LogOut,
  HardHat,
  Users,
  ArrowLeft,
  Download,
  BarChart2,
} from "lucide-react";

// ==========================================
// CONFIGURAÇÃO DEFINITIVA DO BANCO DE DADOS
// ==========================================
// Quando for publicar a sua versão oficial, substitua os valores abaixo
// pelas credenciais fornecidas pelo SEU projeto no Firebase.
const meuFirebaseConfig = {
  apiKey: "AIzaSyBjAScMoCAazRKWVFYsREsYT4m4tI1zHzo",
  authDomain: "notas-sest-senat.firebaseapp.com",
  projectId: "notas-sest-senat",
  storageBucket: "notas-sest-senat.firebasestorage.app",
  messagingSenderId: "439208675105",
  appId: "1:439208675105:web:e78ced3147bf0402d42060",
};

// Lógica de ambiente (Teste vs Produção)
const isSandbox = typeof __firebase_config !== "undefined";
const firebaseConfig = isSandbox
  ? JSON.parse(__firebase_config)
  : meuFirebaseConfig;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Função para definir onde salvar (Pasta de teste vs Sua pasta definitiva)
const getGradesCollection = () => {
  if (isSandbox) {
    return collection(
      db,
      "artifacts",
      typeof __app_id !== "undefined" ? __app_id : "default-app-id",
      "public",
      "data",
      "grades"
    );
  }
  return collection(db, "notas_alunos"); // Coleção definitiva no SEU Firebase
};

const getGradeDoc = (id) => {
  if (isSandbox) {
    return doc(
      db,
      "artifacts",
      typeof __app_id !== "undefined" ? __app_id : "default-app-id",
      "public",
      "data",
      "grades",
      id
    );
  }
  return doc(db, "notas_alunos", id); // Documento definitivo no SEU Firebase
};
// ==========================================

// Utilitários para formatar CPF
const formatCpf = (value) => {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})/, "$1-$2")
    .replace(/(-\d{2})\d+?$/, "$1");
};

const cleanCpf = (value) => value.replace(/\D/g, "");

// Utilitário para formatar nomes
const toTitleCase = (str) => {
  return str.toLowerCase().replace(/(?:^|\s)\S/g, (a) => a.toUpperCase());
};

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("home"); // 'home', 'teacher_login', 'teacher_dashboard', 'student'
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // Autenticação
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== "undefined" &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          // No Firebase definitivo, exige que o modo "Anônimo" esteja ativado no Authentication
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Erro na autenticação:", error);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  // Busca de Dados
  useEffect(() => {
    if (!user) return;

    setLoading(true);
    const gradesRef = getGradesCollection();

    const unsubscribe = onSnapshot(
      gradesRef,
      (snapshot) => {
        const gradesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        gradesData.sort((a, b) => a.name.localeCompare(b.name));
        setGrades(gradesData);
        setLoading(false);
      },
      (error) => {
        console.error("Erro ao buscar notas:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-[#009FE3]/30">
      {/* Header Institucional SEST SENAT */}
      <header className="bg-white border-b-4 border-[#009FE3] shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 md:py-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div
            className="flex flex-col items-center md:items-start cursor-pointer group"
            onClick={() => setView("home")}
          >
            <div className="flex items-center gap-1">
              <h1 className="text-3xl md:text-4xl font-black italic text-[#002E5D] tracking-tighter">
                CNT <span className="font-light text-2xl mx-1">/</span> SEST
                SENAT <span className="font-light text-2xl mx-1">/</span> ITL
              </h1>
            </div>
            <div className="flex items-center w-full mt-1">
              <div className="h-[2px] bg-[#009FE3] flex-grow mr-2"></div>
              <h2 className="text-xl font-medium italic text-[#002E5D] tracking-wide">
                Sistema Transporte
              </h2>
              <div className="h-[2px] bg-[#009FE3] flex-grow ml-2"></div>
            </div>
          </div>

          <div className="text-center md:text-right flex flex-col items-center md:items-end">
            <div className="flex items-center gap-2 text-[#002E5D]">
              <HardHat size={24} />
              <h3 className="text-xl font-bold">Portal de Notas</h3>
            </div>
            <p className="text-sm font-bold text-[#009FE3] mt-1 bg-[#009FE3]/10 px-3 py-1 rounded-full uppercase tracking-wider">
              Técnico em Segurança do Trabalho
            </p>
            {view === "teacher_dashboard" && (
              <button
                onClick={() => setView("home")}
                className="mt-3 flex items-center gap-2 text-slate-500 hover:text-red-600 transition-colors text-sm font-medium"
              >
                <LogOut size={16} /> Sair do Painel
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-4 md:p-6 lg:p-8">
        {loading && view !== "home" ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#002E5D]"></div>
          </div>
        ) : (
          <>
            {view === "home" && <HomeView setView={setView} />}
            {view === "teacher_login" && <TeacherLoginView setView={setView} />}
            {view === "teacher_dashboard" && (
              <TeacherDashboard
                grades={grades}
                showNotification={showNotification}
              />
            )}
            {view === "student" && (
              <StudentView grades={grades} setView={setView} />
            )}
          </>
        )}
      </main>

      {/* Notificações flutuantes */}
      {notification && (
        <div className="fixed bottom-4 right-4 bg-[#002E5D] text-white px-4 py-3 rounded-lg shadow-xl flex items-center gap-2 animate-bounce">
          <Check size={18} className="text-[#009FE3]" />
          {notification}
        </div>
      )}
    </div>
  );
}

// --- Componentes das Telas ---

function HomeView({ setView }) {
  return (
    <div className="flex flex-col items-center justify-center mt-8 md:mt-16 space-y-10">
      <div className="text-center space-y-4">
        <h2 className="text-3xl md:text-4xl font-extrabold text-[#002E5D]">
          Consulta de Resultados
        </h2>
        <p className="text-slate-500 max-w-xl mx-auto text-lg">
          Selecione o seu perfil de acesso ao curso de{" "}
          <strong className="text-[#009FE3]">
            Técnico em Segurança do Trabalho
          </strong>
          .
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl">
        <button
          onClick={() => setView("student")}
          className="group flex flex-col items-center justify-center p-8 bg-white border-2 border-slate-200 rounded-2xl hover:border-[#009FE3] hover:shadow-xl hover:shadow-[#009FE3]/10 transition-all"
        >
          <div className="bg-[#009FE3]/10 text-[#009FE3] p-5 rounded-full mb-4 group-hover:scale-110 transition-transform">
            <Search size={36} />
          </div>
          <span className="text-2xl font-bold text-[#002E5D] group-hover:text-[#009FE3] transition-colors">
            Área do Aluno
          </span>
          <span className="text-slate-500 mt-2 text-center">
            Consultar boletim e notas usando CPF
          </span>
        </button>

        <button
          onClick={() => setView("teacher_login")}
          className="group flex flex-col items-center justify-center p-8 bg-white border-2 border-slate-200 rounded-2xl hover:border-[#002E5D] hover:shadow-xl hover:shadow-[#002E5D]/10 transition-all"
        >
          <div className="bg-[#002E5D]/10 text-[#002E5D] p-5 rounded-full mb-4 group-hover:scale-110 transition-transform">
            <Users size={36} />
          </div>
          <span className="text-2xl font-bold text-[#002E5D]">
            Área do Professor
          </span>
          <span className="text-slate-500 mt-2 text-center">
            Acessar painel de lançamento de notas
          </span>
        </button>
      </div>
    </div>
  );
}

function TeacherLoginView({ setView }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    if (pin === "SenatSSDN128") {
      setView("teacher_dashboard");
    } else {
      setError("Senha incorreta.");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 animate-in fade-in zoom-in-95 duration-300">
      <button
        onClick={() => setView("home")}
        className="text-[#009FE3] hover:underline mb-6 text-sm flex items-center gap-1 font-medium"
      >
        <ArrowLeft size={16} /> Voltar ao Início
      </button>
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 border-t-4 border-t-[#002E5D]">
        <div className="flex justify-center mb-6">
          <div className="bg-[#002E5D]/10 p-4 rounded-full text-[#002E5D]">
            <Lock size={28} />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-center mb-2 text-[#002E5D]">
          Acesso Docente
        </h2>
        <p className="text-center text-slate-500 mb-6 text-sm">
          Insira a senha para gerenciar a turma de Segurança do Trabalho.
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Senha de Acesso
            </label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Digite a senha"
              className="w-full p-3 border-2 border-slate-200 rounded-lg focus:ring-0 focus:border-[#002E5D] outline-none transition-all text-lg"
              autoFocus
            />
          </div>
          {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
          <button
            type="submit"
            className="w-full bg-[#002E5D] hover:bg-[#001f3f] text-white font-bold py-3.5 px-4 rounded-lg transition-colors shadow-md"
          >
            Entrar no Painel
          </button>
        </form>
      </div>
    </div>
  );
}

function TeacherDashboard({ grades, showNotification }) {
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeValue, setGradeValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estatísticas
  const totalStudents = new Set(grades.map((g) => g.cpf)).size;
  const totalGrades = grades.length;
  const averageGrade =
    totalGrades > 0
      ? (grades.reduce((acc, g) => acc + g.grade, 0) / totalGrades).toFixed(1)
      : "0.0";

  const handleCopyLink = () => {
    const url = window.location.href;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(() => {
        showNotification("Link copiado! Envie para a turma.");
      });
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        showNotification("Link copiado! Envie para a turma.");
      } catch (err) {
        console.error("Falha ao copiar", err);
      }
      document.body.removeChild(textArea);
    }
  };

  const handleExportCSV = () => {
    if (grades.length === 0) {
      alert("Não há dados para exportar.");
      return;
    }
    const headers = "Nome,CPF,Disciplina,Nota\n";
    const rows = grades
      .map((g) => `"${g.name}","${formatCpf(g.cpf)}","${g.subject}",${g.grade}`)
      .join("\n");
    const blob = new Blob([headers + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "boletim_sest_senat.csv";
    a.click();
    URL.revokeObjectURL(url);
    showNotification("Planilha exportada com sucesso!");
  };

  const handleAddGrade = async (e) => {
    e.preventDefault();
    if (!name || !cpf || !subject || !gradeValue) return;

    const cleanedCpf = cleanCpf(cpf);
    const formattedName = toTitleCase(name.trim());
    const formattedSubject = toTitleCase(subject.trim());

    // Prevenção de duplicidade
    const isDuplicate = grades.some(
      (g) =>
        g.cpf === cleanedCpf &&
        g.subject.toLowerCase() === formattedSubject.toLowerCase()
    );
    if (isDuplicate) {
      alert(
        `A disciplina "${formattedSubject}" já foi lançada para este aluno.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const gradesRef = getGradesCollection();
      await addDoc(gradesRef, {
        name: formattedName,
        cpf: cleanedCpf,
        subject: formattedSubject,
        grade: parseFloat(gradeValue),
        createdAt: new Date().toISOString(),
      });
      showNotification("Nota lançada com sucesso!");
      setName("");
      setCpf("");
      setSubject("");
      setGradeValue("");
    } catch (error) {
      console.error("Erro ao adicionar nota:", error);
      alert("Houve um erro ao salvar a nota.");
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id) => {
    try {
      const gradeDoc = getGradeDoc(id);
      await deleteDoc(gradeDoc);
      showNotification("Registro removido.");
    } catch (error) {
      console.error("Erro ao remover nota:", error);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h2 className="text-2xl font-bold text-[#002E5D]">
            Painel do Professor
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Gerencie o boletim da turma de Segurança do Trabalho.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center justify-center gap-2 bg-white border-2 border-slate-200 text-slate-600 hover:border-[#002E5D] hover:text-[#002E5D] py-2.5 px-4 rounded-lg font-bold transition-colors shadow-sm"
            title="Baixar planilha"
          >
            <Download size={18} />
            <span className="hidden sm:inline">Exportar Excel</span>
          </button>
          <button
            onClick={handleCopyLink}
            className="flex items-center justify-center gap-2 bg-[#009FE3] text-white hover:bg-[#008AC5] py-2.5 px-5 rounded-lg font-bold transition-colors shadow-md"
          >
            <Copy size={18} />
            <span className="hidden sm:inline">Copiar Link</span>
            <span className="sm:hidden">Link</span>
          </button>
        </div>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4 shadow-sm">
          <div className="bg-[#002E5D]/10 p-3 rounded-lg text-[#002E5D]">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
              Total de Alunos
            </p>
            <p className="text-2xl font-black text-[#002E5D]">
              {totalStudents}
            </p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4 shadow-sm">
          <div className="bg-[#009FE3]/10 p-3 rounded-lg text-[#009FE3]">
            <BarChart2 size={24} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
              Média da Turma
            </p>
            <p className="text-2xl font-black text-[#002E5D]">{averageGrade}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4 shadow-sm">
          <div className="bg-slate-100 p-3 rounded-lg text-slate-500">
            <Check size={24} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
              Total de Notas
            </p>
            <p className="text-2xl font-black text-[#002E5D]">{totalGrades}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulário */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-6">
            <h3 className="text-lg font-bold text-[#002E5D] mb-4 border-b-2 border-slate-100 pb-3">
              Lançar Nova Nota
            </h3>
            <form onSubmit={handleAddGrade} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Nome do Aluno
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: João da Silva"
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#009FE3] focus:border-[#009FE3] outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  CPF
                </label>
                <input
                  type="text"
                  value={cpf}
                  onChange={(e) => setCpf(formatCpf(e.target.value))}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#009FE3] focus:border-[#009FE3] outline-none font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Disciplina
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ex: Prevenção e Controle de Riscos"
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#009FE3] focus:border-[#009FE3] outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Nota Final (0 a 10)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={gradeValue}
                  onChange={(e) => setGradeValue(e.target.value)}
                  placeholder="Ex: 8.5"
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#009FE3] focus:border-[#009FE3] outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#002E5D] hover:bg-[#001f3f] text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:opacity-50 mt-4 shadow-md"
              >
                {isSubmitting ? "Salvando..." : "Adicionar ao Boletim"}
              </button>
            </form>
          </div>
        </div>

        {/* Lista de Notas */}
        <div className="lg:col-span-2">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-[#002E5D] mb-4 flex items-center justify-between border-b-2 border-slate-100 pb-3">
              <span>Registros da Turma</span>
              <span className="bg-[#009FE3]/10 text-[#009FE3] py-1 px-3 rounded-full text-sm font-bold">
                {new Set(grades.map((g) => g.cpf)).size}{" "}
                {new Set(grades.map((g) => g.cpf)).size === 1
                  ? "Aluno Cadastrado"
                  : "Alunos Cadastrados"}
              </span>
            </h3>

            {grades.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <HardHat size={56} className="mx-auto text-slate-200 mb-4" />
                <p className="text-lg font-medium text-slate-500">
                  Nenhum registro encontrado.
                </p>
                <p className="text-sm mt-1">
                  Utilize o formulário ao lado para lançar as notas dos alunos.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.values(
                  grades.reduce((acc, g) => {
                    if (!acc[g.cpf])
                      acc[g.cpf] = { name: g.name, cpf: g.cpf, grades: [] };
                    acc[g.cpf].grades.push(g);
                    return acc;
                  }, {})
                ).map((student) => (
                  <div
                    key={student.cpf}
                    className="border border-slate-200 rounded-xl overflow-hidden shadow-sm"
                  >
                    <div className="bg-[#002E5D]/5 px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                      <div>
                        <h4 className="font-bold text-[#002E5D] text-lg">
                          {student.name}
                        </h4>
                        <span className="text-xs text-[#009FE3] font-bold bg-white px-2 py-0.5 rounded border border-[#009FE3]/20">
                          CPF: {formatCpf(student.cpf)}
                        </span>
                      </div>
                    </div>
                    <table className="w-full text-left border-collapse bg-white">
                      <thead>
                        <tr className="text-slate-500 text-xs uppercase bg-slate-50 border-b border-slate-200">
                          <th className="p-3 font-bold">Disciplina</th>
                          <th className="p-3 font-bold text-center w-24">
                            Nota
                          </th>
                          <th className="p-3 font-bold text-center w-16">
                            Ação
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {student.grades.map((g) => (
                          <tr
                            key={g.id}
                            className="border-b last:border-0 hover:bg-slate-50 transition-colors"
                          >
                            <td className="p-3 text-slate-700 text-sm font-semibold">
                              {g.subject || "N/A"}
                            </td>
                            <td className="p-3 text-center">
                              <span
                                className={`inline-block py-1 w-12 text-center rounded-md text-sm font-black ${
                                  g.grade >= 7
                                    ? "bg-green-100 text-green-700"
                                    : g.grade >= 5
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {g.grade.toFixed(1)}
                              </span>
                            </td>
                            <td className="p-3 text-center">
                              <button
                                onClick={() => handleDelete(g.id)}
                                className="text-slate-300 hover:text-red-500 transition-colors p-1 bg-white rounded-md hover:bg-red-50"
                                title="Remover nota"
                              >
                                <Trash2 size={18} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentView({ grades, setView }) {
  const [searchCpf, setSearchCpf] = useState("");
  const [result, setResult] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const cleanedCpf = cleanCpf(searchCpf);

    if (cleanedCpf.length !== 11) {
      alert("Por favor, digite um CPF válido contendo 11 dígitos.");
      return;
    }

    setHasSearched(true);

    const studentData = grades.filter((g) => g.cpf === cleanedCpf);

    if (studentData.length > 0) {
      setResult(studentData);
    } else {
      setResult("not_found");
    }
  };

  const handleReset = () => {
    setResult(null);
    setSearchCpf("");
    setHasSearched(false);
  };

  return (
    <div className="max-w-xl mx-auto mt-8 md:mt-12 animate-in slide-in-from-bottom-4 duration-500">
      {!hasSearched ? (
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 border-t-4 border-t-[#009FE3]">
          <button
            onClick={() => setView("home")}
            className="text-[#009FE3] hover:underline mb-6 text-sm flex items-center gap-1 font-medium -mt-2 -ml-2"
          >
            <ArrowLeft size={16} /> Voltar ao Início
          </button>

          <div className="flex justify-center mb-6">
            <div className="bg-[#009FE3]/10 p-5 rounded-full text-[#009FE3]">
              <User size={36} />
            </div>
          </div>

          <h2 className="text-3xl font-bold text-center mb-2 text-[#002E5D]">
            Consulta de Boletim
          </h2>
          <p className="text-center text-slate-500 mb-8">
            Digite seu CPF abaixo para visualizar seu desempenho no curso de{" "}
            <strong className="text-slate-700">Segurança do Trabalho</strong>.
          </p>

          <form onSubmit={handleSearch} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-[#002E5D] mb-2">
                Seu CPF
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={searchCpf}
                  onChange={(e) => setSearchCpf(formatCpf(e.target.value))}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className="w-full pl-4 pr-12 py-4 text-xl font-mono border-2 border-slate-200 rounded-xl focus:ring-0 focus:border-[#009FE3] outline-none transition-colors"
                  required
                  autoFocus
                />
                <Search
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#009FE3]"
                  size={24}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#009FE3] hover:bg-[#008AC5] text-white font-bold py-4 px-4 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 text-lg"
            >
              Consultar Minhas Notas
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white p-6 md:p-10 rounded-2xl shadow-xl border border-slate-100 relative overflow-hidden">
          <button
            onClick={handleReset}
            className="absolute top-6 left-6 text-slate-400 hover:text-[#002E5D] transition-colors flex items-center gap-1 text-sm font-medium"
          >
            <ArrowLeft size={16} /> Nova Consulta
          </button>

          {result === "not_found" ? (
            <div className="mt-12 text-center pb-6">
              <div className="w-24 h-24 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search size={40} />
              </div>
              <h3 className="text-2xl font-bold text-[#002E5D] mb-3">
                Aluno não encontrado
              </h3>
              <p className="text-slate-500 mb-8 text-lg">
                Não localizamos nenhum registro para o CPF <br />{" "}
                <strong className="text-[#009FE3] font-mono text-xl">
                  {formatCpf(searchCpf)}
                </strong>
                .
              </p>
              <button
                onClick={handleReset}
                className="bg-[#002E5D] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#001f3f] transition-colors shadow-md"
              >
                Tentar novamente
              </button>
            </div>
          ) : (
            <div className="mt-10 md:mt-6 text-left">
              <div className="text-center mb-8 border-b-2 border-slate-100 pb-8">
                <p className="text-sm font-bold uppercase tracking-widest text-[#009FE3] mb-2">
                  Boletim do Aluno
                </p>
                <h3 className="text-2xl md:text-3xl font-black text-[#002E5D]">
                  {result[0].name}
                </h3>
                <p className="text-slate-500 font-mono mt-2 bg-slate-50 inline-block px-3 py-1 rounded-md">
                  CPF: {formatCpf(result[0].cpf)}
                </p>
              </div>

              <h4 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
                <HardHat className="text-[#009FE3]" size={20} />
                Disciplinas Cursadas
              </h4>

              <div className="space-y-4 mb-8">
                {result.map((g) => (
                  <div
                    key={g.id}
                    className="bg-white rounded-xl p-5 border-2 border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-[#009FE3]/30 transition-colors"
                  >
                    <div>
                      <p className="font-bold text-[#002E5D] text-lg">
                        {g.subject || "Sem disciplina"}
                      </p>
                      <p className="text-sm mt-1 font-semibold flex items-center gap-1">
                        {g.grade >= 7 ? (
                          <span className="text-green-600">
                            ✅ Aprovado com Louvor
                          </span>
                        ) : g.grade >= 5 ? (
                          <span className="text-yellow-600">
                            ⚠️ Aprovado na Média
                          </span>
                        ) : (
                          <span className="text-red-600">
                            ❌ Reprovado / Recuperação
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Nota Final
                      </span>
                      <div
                        className={`text-4xl font-black bg-slate-50 px-4 py-2 rounded-lg border ${
                          g.grade >= 7
                            ? "text-green-600 border-green-100"
                            : g.grade >= 5
                            ? "text-yellow-600 border-yellow-100"
                            : "text-red-600 border-red-100"
                        }`}
                      >
                        {g.grade.toFixed(1)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-[#002E5D]/5 p-4 rounded-lg text-center">
                <p className="text-sm font-semibold text-[#002E5D]">
                  Curso Técnico em Segurança do Trabalho
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
