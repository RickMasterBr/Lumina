import React from "react";
import Link from "next/link";

const Rodape = ({ nomeEmpresa }) => {
  return (
    <footer className="bg-dark-card border-t border-dark-border py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-medium-text">
        <p>
          &copy; {new Date().getFullYear()} {nomeEmpresa}. Todos os direitos
          reservados.
        </p>
        <p className="mt-2 text-sm">
          Construído com <span className="text-brand-primary">React</span>,{" "}
          <span className="text-brand-primary">Next.js</span>, e{" "}
          <span className="text-brand-primary">Tailwind CSS</span>.
        </p>
        <div className="mt-4 flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-4">
          <Link href="/privacidade" className="hover:text-brand-primary">
            Política de Privacidade
          </Link>
          <Link href="/termos" className="hover:text-brand-primary">
            Termos de Serviço
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Rodape;
