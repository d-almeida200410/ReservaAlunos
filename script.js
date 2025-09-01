// Configuração do Firebase (substitua com suas próprias credenciais)
const firebaseConfig = {
  apiKey: "AIzaSyASUPnAaZNrGtUqdy19xq4nz_UmGSRnGfE",
  authDomain: "reservaalunos-6704b.firebaseapp.com",
  projectId: "reservaalunos-6704b",
  storageBucket: "reservaalunos-6704b.firebasestorage.app",
  messagingSenderId: "128240896916",
  appId: "1:128240896916:web:c4f93c8ccf8d81c7765d81"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Referências aos elementos do DOM
const form = document.getElementById("cadastroForm");
const lista = document.getElementById("listaEspera");
const telefoneInput = document.getElementById("telefone");

// Máscara de telefone
telefoneInput.addEventListener("input", function(e) {
  let valor = e.target.value.replace(/\D/g, ""); // Remove não números

  if (valor.length > 11) valor = valor.slice(0, 11);

  if (valor.length > 10) {
    valor = valor.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
  } else if (valor.length > 6) {
    valor = valor.replace(/^(\d{2})(\d{4})(\d{0,4})$/, "($1) $2-$3");
  } else if (valor.length > 2) {
    valor = valor.replace(/^(\d{2})(\d{0,5})$/, "($1) $2");
  } else {
    valor = valor.replace(/^(\d*)$/, "($1");
  }

  e.target.value = valor;
});

// Função para adicionar aluno à lista
function adicionarAlunoLista(aluno, id) {
  const li = document.createElement("li");
  li.setAttribute("data-id", id);
  li.innerHTML = `
    <span><strong>Aluno:</strong> ${aluno.nomeAluno} <br>
    <strong>Telefone:</strong> ${aluno.telefone} <br>
    <strong>Responsável:</strong> ${aluno.responsavel}</span>
    <button class="remove-btn">Remover</button>
  `;

  li.querySelector(".remove-btn").addEventListener("click", () => {
    removerAluno(id, li);
  });

  lista.appendChild(li);
}

// Função para remover aluno
function removerAluno(id, elemento) {
  db.collection("listaEspera").doc(id).delete()
    .then(() => {
      elemento.remove();
    })
    .catch((error) => {
      console.error("Erro ao remover aluno: ", error);
      alert("Erro ao remover aluno. Tente novamente.");
    });
}

// Carregar dados do Firebase quando a página carregar
function carregarDados() {
  db.collection("listaEspera").orderBy("timestamp", "asc")
    .onSnapshot((snapshot) => {
      // Limpar lista antes de carregar os dados
      lista.innerHTML = "";
      
      snapshot.forEach((doc) => {
        adicionarAlunoLista(doc.data(), doc.id);
      });
    }, (error) => {
      console.error("Erro ao carregar dados: ", error);
    });
}

// Adicionar evento de envio do formulário
form.addEventListener("submit", function(event) {
  event.preventDefault();

  const nomeAluno = document.getElementById("nomeAluno").value;
  const telefone = telefoneInput.value;
  const responsavel = document.getElementById("responsavel").value;

  // Adicionar ao Firebase
  db.collection("listaEspera").add({
    nomeAluno: nomeAluno,
    telefone: telefone,
    responsavel: responsavel,
    timestamp: firebase.firestore.FieldValue.serverTimestamp()
  })
  .then(() => {
    form.reset();
  })
  .catch((error) => {
    console.error("Erro ao adicionar aluno: ", error);
    alert("Erro ao cadastrar aluno. Tente novamente.");
  });
});

// Inicializar a aplicação quando a página carregar
document.addEventListener("DOMContentLoaded", function() {
  carregarDados();
});