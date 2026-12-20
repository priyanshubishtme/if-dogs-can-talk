import { copy } from "@/app/content";

type DogIllustrationProps = {
  className?: string;
};

export function DogIllustration({ className = "" }: DogIllustrationProps) {
  return (
    <svg
      aria-label={copy.accessibility.dogCharacter}
      className={`dog-drawing ${className}`}
      fill="none"
      role="img"
      viewBox="0 0 420 420"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="218" cy="370" fill="#C5A994" opacity=".24" rx="112" ry="15" />
      <g className="dog-tail">
        <path
          d="M288 257c43-6 59-31 63-65 3-21 17-28 29-19 13 10 5 35-2 49-18 34-48 54-84 54"
          fill="#E8B96F"
          stroke="#3B302A"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="5"
        />
        <path
          d="M359 187c5 7 11 11 19 13"
          stroke="#C38A4D"
          strokeLinecap="round"
          strokeWidth="3"
        />
      </g>
      <path
        d="M145 225c-33 10-48 41-45 82l4 55c1 10 9 16 19 15l10-1c9-1 14-7 14-16l3-40 20 2-1 41c0 10 7 15 16 15h13c9 0 15-6 16-15l4-40h28l4 41c1 9 7 14 16 14h12c9 0 15-6 15-15l1-59c1-39-15-66-43-76Z"
        fill="#E9BD77"
        stroke="#3B302A"
        strokeLinejoin="round"
        strokeWidth="5"
      />
      <path
        d="M145 264c24 18 82 25 133 1"
        stroke="#CF4A3F"
        strokeLinecap="round"
        strokeWidth="15"
      />
      <path
        d="m219 268-7 12 13 8 11-11-8-10"
        fill="#E8B86E"
        stroke="#3B302A"
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <path
        d="M153 190c-9 11-21 17-33 17-20 1-28-19-22-43 7-26 26-40 45-37"
        fill="#D9A665"
        stroke="#3B302A"
        strokeLinejoin="round"
        strokeWidth="5"
      />
      <path
        d="M270 187c8 11 20 18 32 17 20-2 26-23 18-46-9-25-29-38-48-34"
        fill="#D9A665"
        stroke="#3B302A"
        strokeLinejoin="round"
        strokeWidth="5"
      />
      <path
        d="M117 174c0-57 39-94 94-94 58 0 94 40 94 99 0 55-38 94-94 94-53 0-94-40-94-99Z"
        fill="#F0C982"
        stroke="#3B302A"
        strokeLinejoin="round"
        strokeWidth="5"
      />
      <path
        d="M164 184c9-9 20-10 29-1"
        stroke="#3B302A"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <path
        d="M229 182c10-8 21-7 29 2"
        stroke="#3B302A"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <path
        d="M185 219c15 13 31 14 47 0"
        stroke="#3B302A"
        strokeLinecap="round"
        strokeWidth="4"
      />
      <path
        d="M194 204c6-7 18-8 25-1l-2 12c-7 7-16 7-22 0Z"
        fill="#3B302A"
      />
      <path
        d="M129 147c15-30 39-47 70-49M250 104c20 7 36 22 45 42M128 232c4 11 10 20 17 27M287 226c-4 12-10 21-18 28"
        stroke="#D09E5D"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path
        d="M177 309c-4 20-4 35-3 49m64-49 2 47m42-47 2 51"
        stroke="#C99555"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path
        d="M176 360c-9 8-20 10-33 8m99-7c-9 7-20 9-33 7m93-1c-10 7-21 8-33 5"
        stroke="#3B302A"
        strokeLinecap="round"
        strokeWidth="4"
      />
    </svg>
  );
}
