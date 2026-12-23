export default function PageSheet({ children }: { children: React.ReactNode }) {
  return (
    <div className="sheet-well mx-3 mb-6 rounded-[2rem] p-2 sm:mx-5 sm:mb-8 sm:rounded-[2.5rem] sm:p-3">
      <div className="sheet overflow-hidden rounded-[1.6rem] sm:rounded-[2rem]">{children}</div>
    </div>
  );
}
