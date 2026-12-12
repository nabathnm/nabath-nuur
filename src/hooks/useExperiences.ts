import portfolioData from "virtual:portfolio-data"
import type { Experience } from "../models/experience"

export const FALLBACK_EXPERIENCES: Experience[] = [
  {
    id: 1,
    image: "",
    role: "Mobile Engineer",
    company: "Raion Community",
    start: "2026",
    end: "Present",
    description:
      "Developing mobile applications and collaborating with product, UI/UX, and backend teams to deliver functional and responsive experiences.",
    tasks: [
      "Build mobile applications using Flutter",
      "Implement state management using Provider and BLoC",
      "Integrate REST APIs with mobile applications",
    ],
  },
  {
    id: 2,
    image: "",
    role: "Frontend Developer",
    company: "Raion Community",
    start: "2026",
    end: "Present",
    description:
      "Working on the Raion web platform by developing frontend interfaces and collaborating with backend, product, and UI/UX teams.",
    tasks: [
      "Develop web interfaces using React and Next.js",
      "Build responsive UI with Tailwind CSS",
      "Integrate frontend with backend APIs",
    ],
  },
  {
    id: 3,
    image: "",
    role: "Assistant Practicum",
    company: "Faculty of Computer Science",
    start: "2026",
    end: "Present",
    description:
      "Assisting students in understanding algorithm and data structure concepts through practical sessions and hands-on programming exercises.",
    tasks: [
      "Explain algorithm and data structure concepts",
      "Guide students during practical sessions",
      "Assist students with programming problems",
    ],
  },
  {
    id: 4,
    image: "",
    role: "Public Relations Staff",
    company: "UKM Tapak Suci",
    start: "2025",
    end: "2026",
    description:
      "Contributing to communication and public relations activities within the organization.",
    tasks: [
      "Coordinate internal and external communication",
      "Support organizational events",
      "Assist promotional activities",
    ],
  },
]

export function useExperiences() {
  const experiences =
    portfolioData.experiences.length > 0
      ? portfolioData.experiences
      : FALLBACK_EXPERIENCES

  return {
    experiences: experiences as Experience[],
    loading: false,
    error: null as string | null,
  }
}
