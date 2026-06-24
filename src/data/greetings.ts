import { getTimeSegment } from "@/lib/utils";

interface GreetingEntry {
  greeting: string;
  subGreeting: string;
}

const GREETINGS: Record<string, GreetingEntry> = {
  morning: {
    greeting: "早上好，妈妈 \u{1F33F}",
    subGreeting: "新的一天开始了，照顾好自己",
  },
  afternoon: {
    greeting: "下午好，妈妈 \u{1F33F}",
    subGreeting: "工作再忙也要记得休息",
  },
  evening: {
    greeting: "晚上好，妈妈 \u{1F33F}",
    subGreeting: "夜幕降临，放松一下吧",
  },
  night: {
    greeting: "夜深了，妈妈 \u{1F33F}",
    subGreeting: "夜色虽深，灯火也暖",
  },
};

export function getGreeting(): GreetingEntry {
  const seg = getTimeSegment();
  return GREETINGS[seg] || GREETINGS.morning;
}
