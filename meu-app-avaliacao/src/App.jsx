import React, { useState } from 'react';
import {
  UserPlus, Users, FileText, GraduationCap,
  Trash2, Award, XCircle, ChevronLeft, ChevronRight, CheckCircle2
} from 'lucide-react';

const CRITERIOS_EQUIPE = [
  "A divisão de tarefas foi bem definida entre os membros",
  "A comunicação interna foi eficiente e respeitosa",
  "Os membros colaboraram e se apoiaram mutuamente",
  "Os prazos combinados foram cumpridos pelo grupo",
  "Conflitos foram resolvidos de forma construtiva",
  "Todos participaram ativamente das discussões e decisões",
  "O trabalho individual foi bem integrado ao produto final",
  "O resultado final reflete o esforço coletivo da equipe",
  "Houve clareza sobre os papéis e responsabilidades de cada membro",
  "O grupo demonstrou autonomia e organização ao longo do projeto"
];

const CRITERIOS_INDIVIDUAIS = [
  "Entregou as atividades propostas",
  "Qualidade técnica das entregas individuais",
  "Pontualidade e comprometimento com o grupo",
  "Contribuição, iniciativa e engajamento"
];

const MAX_IND = CRITERIOS_INDIVIDUAIS.length * 5; // 20

const desempenho = (nota) => {
  if (nota >= 9) return { label: 'Excelente', cor: 'text-green-600', bg: 'bg-green-50', borda: 'border-green-300' };
  if (nota >= 7) return { label: 'Bom', cor: 'text-blue-600', bg: 'bg-blue-50', borda: 'border-blue-300' };
  if (nota >= 5) return { label: 'Regular', cor: 'text-yellow-600', bg: 'bg-yellow-50', borda: 'border-yellow-300' };
  return { label: 'Insuficiente', cor: 'text-red-600', bg: 'bg-red-50', borda: 'border-red-300' };
};

export default function App() {
  const [grupoNome, setGrupoNome] = useState('');
  const [alunos, setAlunos] = useState([]);
  const [novoAluno, setNovoAluno] = useState('');
  const [avaliacaoEquipe, setAvaliacaoEquipe] = useState(
    Object.fromEntries(CRITERIOS_EQUIPE.map((_, i) => [i, null]))
  );
  const [avaliacoesInd, setAvaliacoesInd] = useState({});
  const [relatorioGerado, setRelatorioGerado] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState(0);
  const [secao, setSecao] = useState('equipe');

  const criarAvInd = () => ({
    ...Object.fromEntries(CRITERIOS_INDIVIDUAIS.map((_, i) => [i, null])),
    obs: ''
  });

  const adicionarAluno = () => {
    if (!novoAluno.trim()) return;
    const id = Date.now().toString();
    setAlunos(prev => [...prev, { id, nome: novoAluno.trim() }]);
    setAvaliacoesInd(prev => ({ ...prev, [id]: criarAvInd() }));
    setNovoAluno('');
  };

  const removerAluno = (id) => {
    setAlunos(prev => {
      const next = prev.filter(a => a.id !== id);
      if (abaAtiva >= next.length) setAbaAtiva(Math.max(0, next.length - 1));
      return next;
    });
    setAvaliacoesInd(prev => { const n = { ...prev }; delete n[id]; return n; });
  };

  const setEquipe = (idx, val) =>
    setAvaliacaoEquipe(prev => ({ ...prev, [idx]: val }));

  const setIndScore = (alunoId, cIdx, val) =>
    setAvaliacoesInd(prev => ({ ...prev, [alunoId]: { ...prev[alunoId], [cIdx]: val } }));

  const setObs = (alunoId, val) =>
    setAvaliacoesInd(prev => ({ ...prev, [alunoId]: { ...prev[alunoId], obs: val } }));

  // ── Cálculos ──────────────────────────────────────────────
  const equipeSim = CRITERIOS_EQUIPE.filter((_, i) => avaliacaoEquipe[i] === 1).length;
  const equipeRespondidos = CRITERIOS_EQUIPE.filter((_, i) => avaliacaoEquipe[i] !== null).length;
  const equipeBase = (equipeSim / CRITERIOS_EQUIPE.length) * 10;

  const getIndTotal = (id) =>
    CRITERIOS_INDIVIDUAIS.reduce((s, _, i) => s + (avaliacoesInd[id]?.[i] ?? 0), 0);

  const getIndBase = (id) => (getIndTotal(id) / MAX_IND) * 10;

  const avgIndBase = alunos.length > 0
    ? alunos.reduce((s, a) => s + getIndBase(a.id), 0) / alunos.length
    : 0;

  // Nota equipe = 60% critérios de equipe + 40% média das entregas individuais
  const notaEquipe = parseFloat((equipeBase * 0.6 + avgIndBase * 0.4).toFixed(1));

  // Nota individual = 70% entregas individuais + 30% critérios de equipe
  const getNotaInd = (id) =>
    parseFloat((getIndBase(id) * 0.7 + equipeBase * 0.3).toFixed(1));

  // ── Progresso ─────────────────────────────────────────────
  const progEquipe = Math.round((equipeRespondidos / CRITERIOS_EQUIPE.length) * 100);
  const progInd = alunos.length > 0 && alunos[abaAtiva]
    ? Math.round(
        (CRITERIOS_INDIVIDUAIS.filter((_, i) => avaliacoesInd[alunos[abaAtiva].id]?.[i] !== null).length /
          CRITERIOS_INDIVIDUAIS.length) * 100
      )
    : 0;

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* ── Header ── */}
        <header className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
            <GraduationCap size={140} />
          </div>

          <div className="flex items-center gap-4 mb-8">
            <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg shadow-blue-200">
              <GraduationCap size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Avaliação SENAI</h1>
              <p className="text-slate-400 font-medium">Trabalho em equipe · Entregas individuais</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-2 ml-1">Projeto / Grupo</label>
              <input
                type="text"
                className="w-full bg-slate-50 border-2 border-transparent rounded-xl px-5 py-3 focus:bg-white focus:border-blue-500/20 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all"
                placeholder="Nome do projeto"
                value={grupoNome}
                onChange={e => setGrupoNome(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-2 ml-1">Novo Integrante</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  className="flex-1 bg-slate-50 border-2 border-transparent rounded-xl px-5 py-3 focus:bg-white focus:border-blue-500/20 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all"
                  placeholder="Nome do aluno"
                  value={novoAluno}
                  onChange={e => setNovoAluno(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && adicionarAluno()}
                />
                <button
                  onClick={adicionarAluno}
                  className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl transition-all shadow-md hover:shadow-blue-200 active:scale-95"
                >
                  <UserPlus size={24} />
                </button>
              </div>
            </div>
          </div>

          {alunos.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
              {alunos.map((aluno, idx) => {
                const ativo = secao === 'individual' && abaAtiva === idx;
                return (
                  <div
                    key={aluno.id}
                    onClick={() => { setAbaAtiva(idx); setSecao('individual'); }}
                    className={`group flex items-center gap-3 pl-4 pr-2 py-2 rounded-xl text-sm font-bold border-2 transition-all duration-300 cursor-pointer ${
                      ativo
                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100 -translate-y-0.5'
                        : 'bg-white border-slate-100 text-slate-500 hover:border-blue-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className={ativo ? 'text-blue-200' : 'text-slate-300'}>#{idx + 1}</span>
                    {aluno.nome}
                    <button
                      onClick={e => { e.stopPropagation(); removerAluno(aluno.id); }}
                      className={`p-1.5 rounded-lg transition-colors ${ativo ? 'hover:bg-blue-500 text-white' : 'text-slate-300 hover:text-red-500'}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </header>

        {/* ── Main body ── */}
        {alunos.length > 0 ? (
          <main className="space-y-6 pb-20">

            {/* Section toggle */}
            <div className="flex gap-2 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
              <button
                onClick={() => setSecao('equipe')}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
                  secao === 'equipe' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'
                }`}
              >
                Critérios de Equipe
                <span className={`text-xs px-2 py-0.5 rounded-full font-black ${secao === 'equipe' ? 'bg-blue-500 text-blue-100' : 'bg-slate-100 text-slate-400'}`}>
                  {equipeRespondidos}/{CRITERIOS_EQUIPE.length}
                </span>
              </button>
              <button
                onClick={() => setSecao('individual')}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
                  secao === 'individual' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'
                }`}
              >
                Avaliação Individual
                <span className={`text-xs px-2 py-0.5 rounded-full font-black ${secao === 'individual' ? 'bg-blue-500 text-blue-100' : 'bg-slate-100 text-slate-400'}`}>
                  {alunos.length} aluno{alunos.length !== 1 ? 's' : ''}
                </span>
              </button>
            </div>

            {/* ── EQUIPE ── */}
            {secao === 'equipe' && (
              <>
                {/* Progress */}
                <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Progresso da avaliação</p>
                    <div className="w-48 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 transition-all duration-500 rounded-full" style={{ width: `${progEquipe}%` }} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Respondidos</p>
                    <span className="text-lg font-black text-slate-800">{equipeRespondidos}<span className="text-slate-300 font-medium">/{CRITERIOS_EQUIPE.length}</span></span>
                  </div>
                </div>

                <section className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="bg-slate-50/50 px-8 py-4 border-b border-slate-100">
                    <h3 className="font-black text-slate-700 text-xs uppercase tracking-[0.2em] flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      Trabalho em Equipe
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">Avaliação única para o grupo — marque se o critério foi atendido</p>
                  </div>

                  <div className="divide-y divide-slate-50">
                    {CRITERIOS_EQUIPE.map((item, idx) => {
                      const val = avaliacaoEquipe[idx];
                      return (
                        <div key={idx} className="group flex items-center justify-between px-8 py-4 hover:bg-slate-50/50 transition-colors">
                          <div className="flex items-center gap-3 flex-1 mr-4">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${val === 1 ? 'bg-green-500' : val === 0 ? 'bg-red-400' : 'bg-slate-200'}`}>
                              {val !== null && <div className="w-2 h-2 bg-white rounded-full" />}
                            </div>
                            <span className="text-slate-600 font-medium text-sm group-hover:text-slate-900 transition-colors">{item}</span>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <button
                              onClick={() => setEquipe(idx, 0)}
                              className={`px-4 h-9 rounded-xl text-xs font-black transition-all border-2 ${
                                val === 0
                                  ? 'bg-red-500 text-white border-red-500 shadow-md scale-105'
                                  : 'bg-white text-slate-300 border-slate-100 hover:border-red-100 hover:text-red-400'
                              }`}
                            >
                              Não
                            </button>
                            <button
                              onClick={() => setEquipe(idx, 1)}
                              className={`px-4 h-9 rounded-xl text-xs font-black transition-all border-2 ${
                                val === 1
                                  ? 'bg-green-500 text-white border-green-500 shadow-md scale-105'
                                  : 'bg-white text-slate-300 border-slate-100 hover:border-green-100 hover:text-green-400'
                              }`}
                            >
                              Sim
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-blue-50/50 border-t border-slate-100 px-8 py-4 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-500">Score equipe</span>
                    <span className="font-black text-slate-800 text-lg">{equipeSim} <span className="text-slate-300 font-medium text-sm">/ {CRITERIOS_EQUIPE.length}</span></span>
                  </div>
                </section>
              </>
            )}

            {/* ── INDIVIDUAL ── */}
            {secao === 'individual' && alunos[abaAtiva] && (() => {
              const aluno = alunos[abaAtiva];
              const avInd = avaliacoesInd[aluno.id] ?? {};
              const indTotal = getIndTotal(aluno.id);
              return (
                <>
                  {/* Student nav */}
                  <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 font-black text-lg">
                        {aluno.nome.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Avaliando</p>
                        <h2 className="text-lg font-bold text-slate-800">{aluno.nome}</h2>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right mr-2">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Conclusão</p>
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500 transition-all duration-500 rounded-full" style={{ width: `${progInd}%` }} />
                        </div>
                      </div>
                      <button
                        onClick={() => setAbaAtiva(Math.max(0, abaAtiva - 1))}
                        disabled={abaAtiva === 0}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 transition-all"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        onClick={() => setAbaAtiva(Math.min(alunos.length - 1, abaAtiva + 1))}
                        disabled={abaAtiva === alunos.length - 1}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 transition-all"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>

                  <section className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="bg-slate-50/50 px-8 py-4 border-b border-slate-100">
                      <h3 className="font-black text-slate-700 text-xs uppercase tracking-[0.2em] flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                        Entregas Individuais — escala 0 a 5
                      </h3>
                    </div>

                    <div className="divide-y divide-slate-50">
                      {CRITERIOS_INDIVIDUAIS.map((item, i) => {
                        const score = avInd[i] ?? null;
                        return (
                          <div key={i} className="px-8 py-5 hover:bg-slate-50/30 transition-colors">
                            <div className="flex items-start justify-between gap-4 mb-3">
                              <span className="text-slate-700 font-medium text-sm">{item}</span>
                              <span className={`font-black text-lg min-w-[28px] text-right ${score === null ? 'text-slate-200' : score <= 2 ? 'text-yellow-500' : score <= 4 ? 'text-blue-600' : 'text-green-600'}`}>
                                {score ?? '–'}
                              </span>
                            </div>
                            <div className="flex gap-2">
                              {[0, 1, 2, 3, 4, 5].map(v => (
                                <button
                                  key={v}
                                  onClick={() => setIndScore(aluno.id, i, v)}
                                  className={`flex-1 h-10 rounded-xl text-sm font-black transition-all border-2 ${
                                    score === v
                                      ? v === 0
                                        ? 'bg-red-500 text-white border-red-500 shadow-md scale-105'
                                        : v <= 2
                                        ? 'bg-yellow-400 text-yellow-900 border-yellow-400 shadow-md scale-105'
                                        : v <= 4
                                        ? 'bg-blue-500 text-white border-blue-500 shadow-md scale-105'
                                        : 'bg-green-500 text-white border-green-500 shadow-md scale-105'
                                      : 'bg-white text-slate-300 border-slate-100 hover:border-blue-200 hover:text-blue-400'
                                  }`}
                                >
                                  {v}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Observation field */}
                    <div className="px-8 py-5 border-t border-slate-100">
                      <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-2">Observações individuais</label>
                      <textarea
                        className="w-full bg-slate-50 border-2 border-transparent rounded-xl px-4 py-3 text-sm text-slate-700 focus:bg-white focus:border-blue-500/20 outline-none transition-all resize-none"
                        rows={3}
                        placeholder="Comentários sobre a participação e entregas deste aluno..."
                        value={avInd.obs ?? ''}
                        onChange={e => setObs(aluno.id, e.target.value)}
                      />
                    </div>

                    <div className="bg-slate-50/50 border-t border-slate-100 px-8 py-4 flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-500">Score individual</span>
                      <span className="font-black text-slate-800 text-lg">
                        {indTotal} <span className="text-slate-300 font-medium text-sm">/ {MAX_IND}</span>
                      </span>
                    </div>
                  </section>
                </>
              );
            })()}

            <button
              onClick={() => setRelatorioGerado(true)}
              className="w-full bg-slate-900 hover:bg-black text-white font-black py-5 rounded-2xl shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-3 group hover:-translate-y-1 active:translate-y-0"
            >
              <FileText size={22} className="group-hover:rotate-6 transition-transform" />
              FINALIZAR AVALIAÇÃO DO GRUPO
            </button>
          </main>
        ) : (
          <div className="text-center py-24 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users size={32} className="text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Nenhum aluno cadastrado</h3>
            <p className="text-slate-400 max-w-xs mx-auto text-sm">
              Adicione os integrantes no topo para começar a avaliação.
            </p>
          </div>
        )}

        {/* ── Relatório Modal ── */}
        {relatorioGerado && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl overflow-y-auto max-h-[90vh] print:max-h-none print:overflow-visible">
              <div className="p-10">
                {/* Report header */}
                <div className="flex justify-between items-start mb-10">
                  <div>
                    <span className="inline-block bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-3">Resultado Final</span>
                    <h2 className="text-3xl font-black text-slate-900">Relatório Consolidado</h2>
                    <p className="text-slate-400 mt-1">
                      Projeto: <span className="text-slate-900 font-bold">{grupoNome || 'Não identificado'}</span>
                    </p>
                  </div>
                  <button onClick={() => setRelatorioGerado(false)} className="p-2 hover:bg-slate-100 rounded-xl print:hidden">
                    <XCircle className="text-slate-300 hover:text-slate-500" size={28} />
                  </button>
                </div>

                {/* ── Seção Equipe ── */}
                <div className="mb-10">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                    <div className="w-3 h-0.5 bg-slate-300" /> Critérios de Equipe
                  </h3>
                  <div className={`${desempenho(notaEquipe).bg} border-2 ${desempenho(notaEquipe).borda} rounded-2xl p-6`}>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="bg-white/70 p-4 rounded-xl text-center">
                        <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Critérios Sim</span>
                        <span className="text-2xl font-black text-slate-800">{equipeSim}<span className="text-xs text-slate-300">/{CRITERIOS_EQUIPE.length}</span></span>
                      </div>
                      <div className="bg-white/70 p-4 rounded-xl text-center">
                        <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Base Equipe</span>
                        <span className="text-2xl font-black text-slate-700">{equipeBase.toFixed(1)}</span>
                      </div>
                      <div className="bg-white/70 p-4 rounded-xl text-center">
                        <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Nota Final</span>
                        <span className={`text-2xl font-black ${desempenho(notaEquipe).cor}`}>{notaEquipe.toFixed(1)}</span>
                      </div>
                    </div>

                    {/* Criterios list */}
                    <div className="space-y-2">
                      {CRITERIOS_EQUIPE.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-sm">
                          <div className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center ${avaliacaoEquipe[idx] === 1 ? 'bg-green-500' : avaliacaoEquipe[idx] === 0 ? 'bg-red-400' : 'bg-slate-200'}`}>
                            <div className="w-2 h-2 bg-white rounded-full" />
                          </div>
                          <span className="text-slate-600 flex-1">{item}</span>
                          <span className={`font-black text-xs px-2 py-0.5 rounded-full ${
                            avaliacaoEquipe[idx] === 1 ? 'bg-green-100 text-green-700' :
                            avaliacaoEquipe[idx] === 0 ? 'bg-red-100 text-red-600' :
                            'bg-slate-100 text-slate-400'
                          }`}>
                            {avaliacaoEquipe[idx] === 1 ? 'Sim' : avaliacaoEquipe[idx] === 0 ? 'Não' : '–'}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-[10px] text-slate-500 font-bold mt-4 pt-3 border-t border-white/50">
                      Nota equipe = 60% critérios de equipe ({equipeBase.toFixed(1)}) + 40% média das entregas individuais ({avgIndBase.toFixed(1)})
                    </p>
                  </div>
                </div>

                {/* ── Seção Individual ── */}
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                  <div className="w-3 h-0.5 bg-slate-300" /> Avaliações Individuais
                </h3>
                <div className="space-y-6">
                  {alunos.map(aluno => {
                    const notaInd = getNotaInd(aluno.id);
                    const indTotal = getIndTotal(aluno.id);
                    const indBase = getIndBase(aluno.id) * 10;
                    const d = desempenho(notaInd);
                    const obs = avaliacoesInd[aluno.id]?.obs;
                    return (
                      <div key={aluno.id} className={`border-2 ${d.borda} rounded-2xl overflow-hidden`}>
                        {/* Student header */}
                        <div className={`${d.bg} px-6 py-4 flex justify-between items-center`}>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/70 rounded-xl flex items-center justify-center font-black text-slate-700">
                              {aluno.nome.charAt(0).toUpperCase()}
                            </div>
                            <h4 className="font-black text-lg text-slate-800">{aluno.nome}</h4>
                          </div>
                          <span className={`text-xs font-black uppercase px-3 py-1 rounded-full bg-white/70 ${d.cor}`}>
                            {d.label}
                          </span>
                        </div>

                        {/* Score cards */}
                        <div className="p-6">
                          <div className="grid grid-cols-3 gap-3 mb-5">
                            <div className="bg-slate-50 p-3 rounded-xl text-center">
                              <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Score</span>
                              <span className="text-xl font-black text-slate-800">{indTotal}<span className="text-xs text-slate-300">/{MAX_IND}</span></span>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-xl text-center">
                              <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Nota Base</span>
                              <span className="text-xl font-black text-slate-700">{(getIndBase(aluno.id) * 10).toFixed(1)}</span>
                            </div>
                            <div className={`${d.bg} p-3 rounded-xl text-center border ${d.borda}`}>
                              <span className={`block text-[10px] font-black uppercase tracking-widest mb-1 ${d.cor}`}>Nota Final</span>
                              <span className={`text-xl font-black ${d.cor}`}>{notaInd.toFixed(1)}</span>
                            </div>
                          </div>

                          {/* Individual criteria breakdown */}
                          <div className="space-y-3 mb-4">
                            {CRITERIOS_INDIVIDUAIS.map((crit, i) => {
                              const s = avaliacoesInd[aluno.id]?.[i] ?? 0;
                              return (
                                <div key={i}>
                                  <div className="flex items-center justify-between text-sm mb-1">
                                    <span className="text-slate-500 text-xs">{crit}</span>
                                    <span className="font-black text-slate-700 text-xs">{s}/5</span>
                                  </div>
                                  <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map(v => (
                                      <div
                                        key={v}
                                        className={`flex-1 h-2 rounded-full transition-all ${
                                          v <= s
                                            ? s <= 2 ? 'bg-yellow-400' : s <= 4 ? 'bg-blue-400' : 'bg-green-500'
                                            : 'bg-slate-100'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {obs && (
                            <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mb-3">
                              <p className="text-xs font-black uppercase tracking-wide text-amber-600 mb-1">Observações</p>
                              <p className="text-sm text-amber-800">{obs}</p>
                            </div>
                          )}

                          <p className="text-[10px] text-slate-400 font-bold pt-3 border-t border-slate-100">
                            Nota individual = 70% entregas individuais ({(getIndBase(aluno.id) * 10).toFixed(1)}) + 30% critérios de equipe ({equipeBase.toFixed(1)})
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Summary table */}
                <div className="mt-8 bg-slate-900 rounded-2xl p-6 text-white">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Resumo de Notas</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center py-2 border-b border-slate-700">
                      <span className="text-slate-300 text-sm font-bold">Grupo ({grupoNome || '—'})</span>
                      <span className={`text-xl font-black ${desempenho(notaEquipe).cor}`}>{notaEquipe.toFixed(1)}</span>
                    </div>
                    {alunos.map(aluno => {
                      const n = getNotaInd(aluno.id);
                      return (
                        <div key={aluno.id} className="flex justify-between items-center py-2 border-b border-slate-800">
                          <span className="text-slate-400 text-sm">{aluno.nome}</span>
                          <span className={`font-black ${desempenho(n).cor}`}>{n.toFixed(1)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-8 flex gap-4 print:hidden">
                  <button
                    onClick={() => window.print()}
                    className="flex-[2] bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                  >
                    <Award size={20} /> GERAR PDF / IMPRIMIR
                  </button>
                  <button
                    onClick={() => setRelatorioGerado(false)}
                    className="flex-1 bg-slate-100 text-slate-500 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all active:scale-[0.98]"
                  >
                    VOLTAR
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}