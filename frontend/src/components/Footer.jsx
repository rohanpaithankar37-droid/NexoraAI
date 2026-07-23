import React from 'react';

const Footer = () => {
  return (
    <footer className="w-full py-6 text-center border-t text-[11px] text-slate-500 dark:text-slate-600 glass-panel mt-auto">
      <div className="container mx-auto px-6">
        <p>© {new Date().getFullYear()} NexoraAI. All rights reserved. Full Stack BI Scaffolding.</p>
      </div>
    </footer>
  );
};

export default Footer;
