type UnavailableProps = {
  title: string;
  children?: React.ReactNode;
};

export function Unavailable({ title, children }: UnavailableProps) {
  return (
    <div data-surface="paper">
      <div className="wrap page-head" style={{ minHeight: "70svh" }}>
        <h1 className="display page-title">{title}</h1>
        <div className="prose-lead">
          <p>I couldn’t load this right now. Please try again in a minute.</p>
          {children}
        </div>
      </div>
    </div>
  );
}
