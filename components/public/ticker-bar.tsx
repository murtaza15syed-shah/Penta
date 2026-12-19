interface TickerBarProps {
  config: {
    message: string;
    background_color: string;
    text_color: string;
    speed: number;
    display_mode: 'scroll' | 'static';
  };
  integrated?: boolean;
}

export function TickerBar({ config, integrated = false }: TickerBarProps) {
  if (!config.message) return null;

  const style: React.CSSProperties = {
    backgroundColor: config.background_color,
    color: config.text_color || '#FFFFFF',
    ...(config.display_mode === 'scroll'
      ? ({ '--marquee-duration': `${Math.max(10, config.speed)}s` } as React.CSSProperties)
      : {}),
  };

  const content = (
    <span className="whitespace-nowrap px-4 text-sm font-medium tracking-wide">
      {config.message}
    </span>
  );

  return (
    <div
      style={style}
      className={`block w-full overflow-hidden py-2 ${integrated ? 'relative z-20 m-0' : ''}`}
      role="status"
    >
      {config.display_mode === 'scroll' ? (
        <div className="flex w-max animate-marquee">
          <span className="flex">
            {content}
            {content}
          </span>
          <span className="flex" aria-hidden="true">
            {content}
            {content}
          </span>
        </div>
      ) : (
        <div className="text-center">{content}</div>
      )}
    </div>
  );
}
