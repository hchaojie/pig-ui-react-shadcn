export interface IframeViewProps {
  src: string;
}

export default function IframeView({ src }: IframeViewProps) {
  return (
    <div className="h-full w-full p-2">
      <iframe
        src={src}
        title={src}
        className="h-full min-h-[calc(100vh-140px)] w-full rounded-lg border border-border bg-card"
      />
    </div>
  );
}
