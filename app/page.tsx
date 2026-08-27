"use client";

import { useState, useCallback, use, useEffect } from "react";

interface DailyEntry {
  id: string;
  date: string;
  morning: {
    cash: number;
  };
  afternoon: {
    cash: number;
  };
  evening: {
    cash: number;
  };
  cardMachine: {
    gross: number;
    net: number;
  };
  pix: number;
}

// Componente interno para carregar dados
function FinanceApp() {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [currentDate, setCurrentDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [morningCash, setMorningCash] = useState("");
  const [afternoonCash, setAfternoonCash] = useState("");
  const [eveningCash, setEveningCash] = useState("");
  const [cardGross, setCardGross] = useState("");
  const [cardNet, setCardNet] = useState("");
  const [pix, setPix] = useState("");
  const [copied, setCopied] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!isLoaded) {
      const saved = localStorage.getItem("financeEntries");
      if (saved) {
        setEntries(JSON.parse(saved));
      }
      setIsLoaded(true);
    }
  }, [isLoaded]);

  const clearForm = useCallback(() => {
    setMorningCash("");
    setAfternoonCash("");
    setEveningCash("");
    setCardGross("");
    setCardNet("");
    setPix("");
  }, []);

  const saveEntry = useCallback(() => {
    const newEntry: DailyEntry = {
      id: new Date().getTime().toString(),
      date: currentDate,
      morning: {
        cash: parseFloat(morningCash) || 0,
      },
      afternoon: {
        cash: parseFloat(afternoonCash) || 0,
      },
      evening: {
        cash: parseFloat(eveningCash) || 0,
      },
      cardMachine: {
        gross: parseFloat(cardGross) || 0,
        net: parseFloat(cardNet) || 0,
      },
      pix: parseFloat(pix) || 0,
    };

    const updatedEntries = [...entries, newEntry];
    setEntries(updatedEntries);
    localStorage.setItem("financeEntries", JSON.stringify(updatedEntries));

    clearForm();
  }, [
    currentDate,
    morningCash,
    afternoonCash,
    eveningCash,
    cardGross,
    cardNet,
    pix,
    entries,
    clearForm,
  ]);

  const generateReport = (entry: DailyEntry) => {
    const dateFormatted = new Date(entry.date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    let report = `${dateFormatted}\n`;

    if (entry.morning.cash > 0) {
      report += `\nManhã\n*Dinheiro*\nR$ ${entry.morning.cash.toFixed(2).replace(".", ",")}\n`;
    }

    if (entry.afternoon.cash > 0) {
      report += `\nTarde\n*Dinheiro*\nR$ ${entry.afternoon.cash.toFixed(2).replace(".", ",")}\n`;
    }

    if (entry.evening.cash > 0) {
      report += `\nNoite\n*Dinheiro*\nR$ ${entry.evening.cash.toFixed(2).replace(".", ",")}\n`;
    }

    if (entry.cardMachine.gross > 0 || entry.cardMachine.net > 0) {
      report += `\n*Maquininha*\nBruto: R$ ${entry.cardMachine.gross.toFixed(2).replace(".", ",")}\nLiquido: R$ ${entry.cardMachine.net.toFixed(2).replace(".", ",")}\n`;
    }

    if (entry.pix > 0) {
      report += `\n*Pix*\nR$ ${entry.pix.toFixed(2).replace(".", ",")}\n`;
    }

    return report;
  };

  const copyReport = (entry: DailyEntry) => {
    const report = generateReport(entry);
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const deleteEntry = (id: string) => {
    const updatedEntries = entries.filter((e) => e.id !== id);
    setEntries(updatedEntries);
    localStorage.setItem("financeEntries", JSON.stringify(updatedEntries));
  };

  const totalCash = entries.reduce(
    (acc, e) => acc + e.morning.cash + e.afternoon.cash + e.evening.cash,
    0,
  );

  const totalCardGross = entries.reduce(
    (acc, e) => acc + e.cardMachine.gross,
    0,
  );
  const totalCardNet = entries.reduce((acc, e) => acc + e.cardMachine.net, 0);
  const totalPix = entries.reduce((acc, e) => acc + e.pix, 0);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Controle Financeiro
        </h1>

        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-700">
            Novo Lançamento
          </h2>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data
            </label>
            <input
              type="date"
              value={currentDate}
              onChange={(e) => setCurrentDate(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dinheiro - Manhã¹¹
            </label>
            <input
              type="number"
              step="0.01"
              value={morningCash}
              onChange={(e) => setMorningCash(e.target.value)}
              placeholder="R$ 0,00"
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dinheiro - Tarde
            </label>
            <input
              type="number"
              step="0.01"
              value={afternoonCash}
              onChange={(e) => setAfternoonCash(e.target.value)}
              placeholder="R$ 0,00"
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dinheiro - Noite
            </label>
            <input
              type="number"
              step="0.01"
              value={eveningCash}
              onChange={(e) => setEveningCash(e.target.value)}
              placeholder="R$ 0,00"
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Maquininha - Bruto
              </label>
              <input
                type="number"
                step="0.01"
                value={cardGross}
                onChange={(e) => setCardGross(e.target.value)}
                placeholder="R$ 0,00"
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Maquininha - Líquido
              </label>
              <input
                type="number"
                step="0.01"
                value={cardNet}
                onChange={(e) => setCardNet(e.target.value)}
                placeholder="R$ 0,00"
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pix
            </label>
            <input
              type="number"
              step="0.01"
              value={pix}
              onChange={(e) => setPix(e.target.value)}
              placeholder="R$ 0,00"
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <button
            onClick={saveEntry}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Salvar
          </button>
        </div>

        {entries.length > 0 && (
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <h2 className="text-lg font-semibold mb-3 text-gray-700">
              Totais Gerais
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Dinheiro Total:</span>
                <span className="font-semibold">
                  R$ {totalCash.toFixed(2).replace(".", ",")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Maquininha (Bruto):</span>
                <span className="font-semibold">
                  R$ {totalCardGross.toFixed(2).replace(".", ",")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Maquininha (Lí¹¹quido):</span>
                <span className="font-semibold">
                  R$ {totalCardNet.toFixed(2).replace(".", ",")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pix Total:</span>
                <span className="font-semibold">
                  R$ {totalPix.toFixed(2).replace(".", ",")}
                </span>
              </div>
            </div>
          </div>
        )}

        {entries.length > 0 && (
          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="text-lg font-semibold mb-4 text-gray-700">
              Lanç¹¹amentos
            </h2>
            <div className="space-y-4">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="border border-gray-200 rounded p-3"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-800">
                      {new Date(entry.date).toLocaleDateString("pt-BR")}
                    </h3>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Excluir
                    </button>
                  </div>

                  <div className="text-sm text-gray-600 space-y-1 mb-3">
                    {entry.morning.cash > 0 && (
                      <div>
                        Manhã¹¹: R${" "}
                        {entry.morning.cash.toFixed(2).replace(".", ",")}
                      </div>
                    )}
                    {entry.afternoon.cash > 0 && (
                      <div>
                        Tarde: R${" "}
                        {entry.afternoon.cash.toFixed(2).replace(".", ",")}
                      </div>
                    )}
                    {entry.evening.cash > 0 && (
                      <div>
                        Noite: R${" "}
                        {entry.evening.cash.toFixed(2).replace(".", ",")}
                      </div>
                    )}
                    {(entry.cardMachine.gross > 0 ||
                      entry.cardMachine.net > 0) && (
                      <div>
                        Maquininha: R${" "}
                        {entry.cardMachine.gross.toFixed(2).replace(".", ",")} /
                        R$ {entry.cardMachine.net.toFixed(2).replace(".", ",")}
                      </div>
                    )}
                    {entry.pix > 0 && (
                      <div>
                        Pix: R$ {entry.pix.toFixed(2).replace(".", ",")}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => copyReport(entry)}
                    className={`w-full py-2 rounded font-medium transition ${
                      copied
                        ? "bg-green-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {copied ? "Copiado!" : "Copiar Relatório"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  return <FinanceApp />;
}
