type LivesDisplayProps = {
  remaining: number;
  total: number;
  lostLife: boolean;
};

const heartShards = ["upper-left", "upper-right", "lower-left", "lower-right"];

export function LivesDisplay({ remaining, total, lostLife }: LivesDisplayProps) {
  return (
    <div className="lives">
      <span className="sr-only" role="status" aria-atomic="true">
        {remaining} of {total} lives remaining
      </span>
      <span aria-hidden="true">Lives</span>
      <span aria-hidden="true" className="lives-hearts">
        {Array.from({ length: total }, (_, index) => {
          const shattering = lostLife && index === remaining;
          return (
            <span className="life-heart" data-remaining={index < remaining} key={index}>
              <span className={shattering ? "life-heart-lost" : undefined}>
                {index < remaining ? "♥" : "♡"}
              </span>
              {shattering && (
                <span className="heart-shatter">
                  {heartShards.map((shard) => (
                    <span key={shard} className={`heart-shard heart-shard-${shard}`}>
                      ♥
                    </span>
                  ))}
                </span>
              )}
            </span>
          );
        })}
      </span>
    </div>
  );
}
