import "server-only";
import { PEOPLE } from "@/data/people";

/** 예시 고르기 화면에 필요한 값만 넘긴다. */
export const listExamples = () => PEOPLE.map(({ id, label, exams }) => ({ id, label, times: exams.length }));

export const isExample = (id: unknown): id is string => PEOPLE.some((person) => person.id === id);
