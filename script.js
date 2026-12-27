
const WHATSAPP_NUMBER = "5511912681113";
const WHATSAPP_MESSAGE = "Olá! Vim pelo site da Harmonia Câmara Privada e gostaria de mais informações.";

const CONTACT_EMAIL = "rodneicjorge@gmail.com";
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

document.addEventListener("DOMContentLoaded", () => {

  // WHATSAPP
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

  document.querySelectorAll("[data-wa]").forEach(a => {
    a.setAttribute("href", waUrl);
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
  });

  // HEADER
  const header = document.getElementById("siteHeader");

  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 40);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // MENU HAMBURGUER
  const toggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  const setMenu = (open) => {
    navMenu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };

  toggle.addEventListener("click", () => {
    setMenu(!navMenu.classList.contains("open"));
  });

  navMenu.querySelectorAll("a").forEach(link => {
    if (!link.hasAttribute("data-wa")) {
      link.addEventListener("click", () => setMenu(false));
    }
  });

  // ANIMAÇÕES
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealEls.forEach(el => io.observe(el));

  } else {
    revealEls.forEach(el => el.classList.add("visible"));
  }

  // FORMULÁRIO DE CONTATO
  // Envio direto, sem abrir programa de e-mail.

  const form = document.getElementById("contactForm");
  const feedback = document.getElementById("formFeedback");

  if (!form || !feedback) return;

  const submitButton = form.querySelector(
    'button[type="submit"], input[type="submit"]'
  );

  const fields = {
    nome: {
      wrap: "fg-nome",
      check: v => v.trim().length >= 2
    },

    email: {
      wrap: "fg-email",
      check: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
    },

    telefone: {
      wrap: "fg-tel",
      check: v => v.replace(/\D/g, "").length >= 10
    },

    assunto: {
      wrap: "fg-assunto",
      check: v => v !== ""
    },

    mensagem: {
      wrap: "fg-msg",
      check: v => v.trim().length >= 10
    }
  };

  // VALIDAÇÃO DOS CAMPOS

  const setInvalid = (key, invalid) => {

    document.getElementById(fields[key].wrap)
      .classList.toggle("invalid", invalid);

    const input = document.getElementById(
      key === "mensagem"
        ? "mensagem"
        : key === "telefone"
          ? "telefone"
          : key
    );

    input.setAttribute("aria-invalid", String(invalid));
  };

  Object.keys(fields).forEach(key => {

    const input = document.getElementById(key);

    input.addEventListener("blur", () => {
      setInvalid(key, !fields[key].check(input.value));
    });

    input.addEventListener("input", () => {

      if (
        document.getElementById(fields[key].wrap)
          .classList.contains("invalid")
      ) {
        setInvalid(key, !fields[key].check(input.value));
      }

    });

  });

  // ENVIO DO FORMULÁRIO

  form.addEventListener("submit", async (e) => {

    e.preventDefault();

    let ok = true;
    let firstInvalid = null;

    // Verifica campos

    Object.keys(fields).forEach(key => {

      const input = document.getElementById(key);
      const invalid = !fields[key].check(input.value);

      setInvalid(key, invalid);

      if (invalid && !firstInvalid) {
        firstInvalid = input;
      }

      if (invalid) ok = false;

    });

    // Verifica LGPD

    const lgpd = document.getElementById("lgpd");
    const lgpdErr = document.getElementById("lgpd-err");

    lgpdErr.style.display = lgpd.checked ? "none" : "block";

    if (!lgpd.checked) {
      ok = false;

      if (!firstInvalid) {
        firstInvalid = lgpd;
      }
    }

    // Se houver erro

    if (!ok) {

      feedback.className = "form-feedback error";

      feedback.textContent =
        "Revise os campos destacados e tente novamente.";

      if (firstInvalid) firstInvalid.focus();

      return;
    }

    // Coleta informações

    const value = id =>
      document.getElementById(id).value.trim();

    const payload = {

      nome: value("nome"),

      email: value("email"),

      telefone: value("telefone"),

      assunto: value("assunto"),

      mensagem: value("mensagem"),

      consentimento_lgpd: "Sim",

      _subject: "Contato pelo site – Harmonia Câmara Privada",

      _template: "table",

      _captcha: "false"

    };

    // Estado de envio

    if (submitButton) {
      submitButton.disabled = true;
    }

    feedback.className = "form-feedback";

    feedback.textContent = "Enviando sua mensagem...";

    try {

      // ENVIO DIRETO PARA O SERVIÇO

      const response = await fetch(FORM_ENDPOINT, {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },

        body: JSON.stringify(payload)

      });

      const result = await response.json();

      if (!response.ok || result.success !== "true") {

        throw new Error(
          result.message || "Não foi possível enviar a mensagem."
        );

      }

      // ENVIO CONCLUÍDO

      feedback.className = "form-feedback success";

      feedback.textContent =
        "Mensagem enviada com sucesso! Nossa equipe entrará em contato.";

      form.reset();

      Object.keys(fields).forEach(key => {
        setInvalid(key, false);
      });

      lgpdErr.style.display = "none";

    } catch (error) {

      console.error("Erro ao enviar formulário:", error);

      feedback.className = "form-feedback error";

      feedback.textContent =
        "Não foi possível enviar sua mensagem agora. Tente novamente em instantes ou fale conosco pelo WhatsApp.";

    } finally {

      if (submitButton) {
        submitButton.disabled = false;
      }

    }

  });

});
