type LivesDisplayProps = {
  remaining: number;
  total: number;
};

export function LivesDisplay({ remaining, total }: LivesDisplayProps) {
  return (
    <div className="lives">
      <span className="sr-only">{remaining} of {total} lives remaining</span>
      <span aria-hidden="true">Lives</span>
      <span aria-hidden="true" className="lives-hearts">
        {"♥".repeat(remaining)}{"♡".repeat(total - remaining)}
      </span>
    </div>
  );
}
