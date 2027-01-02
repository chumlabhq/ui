import { Avatar } from "@chumlab/ui/avatar";

export default function AvatarExample() {
  return (
    <>
      <div className="text-center">
        <Avatar
          src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop"
          name="John Doe"
          imageConfig={{ loading: "lazy" }}
        />
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">lazy (default)</p>
      </div>
      <div className="text-center">
        <Avatar
          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop"
          name="Marco Silva"
          imageConfig={{ loading: "eager", decoding: "sync" }}
        />
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">eager + sync</p>
      </div>
      <div className="text-center">
        <Avatar
          src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop"
          name="Ethan Brooks"
          imageConfig={{ fetchPriority: "high" }}
        />
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">high priority</p>
      </div>
    </>
  );
}
