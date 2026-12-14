// Bài nói mẫu 60 giây cho "Rút thẻ": 12 đề × 20 tổ hợp = 240 bài (14/12/2026).
// Mỗi đề có 6 cụm. Web rút 3 trong 6 cụm, nên có 20 tổ hợp; mỗi tổ hợp có một bài mẫu theo PREP dùng đủ 3 cụm đó.
// Cụm trong bài mẫu đánh dấu bằng {{ }}. Tên cụm phải giống hệt `phrase` trong bài đọc để lấy nghĩa tiếng Việt.
// TRẠNG THÁI: bản nháp do Claude viết, CHƯA được Uyên duyệt.
//
// Khoá của mỗi bài mẫu = số thứ tự 3 cụm (tính từ 0, xếp tăng dần), ví dụ "0-2-5".

import study_alone from './draw-sets/study-alone';
import part_time_jobs from './draw-sets/part-time-jobs';
import social_media_patience from './draw-sets/social-media-patience';
import online_classes from './draw-sets/online-classes';
import five_year_plan from './draw-sets/five-year-plan';
import learn_to_cook from './draw-sets/learn-to-cook';
import quit_something from './draw-sets/quit-something';
import phones from './draw-sets/phones';
import travel_alone from './draw-sets/travel-alone';
import live_with_parents from './draw-sets/live-with-parents';
import one_thing_or_many from './draw-sets/one-thing-or-many';

export type PrepSample = { point: string; reason: string; example: string; point_again: string };
export type DrawSet = { prompt: string; status: 'draft' | 'approved'; phrases: string[]; samples: Record<string, PrepSample> };

// The other prompts live in ./draw-sets/, one file per prompt, as plain rows:
// [key, point, reason, example, point_again]. All are drafts by Claude (14/12/2026), not yet approved.
type RowSet = { prompt: string; phrases: string[]; rows: string[][] };
const fromRows = (d: RowSet, status: DrawSet['status'] = 'draft'): DrawSet => ({
  prompt: d.prompt,
  status,
  phrases: d.phrases,
  samples: Object.fromEntries(d.rows.map(([k, point, reason, example, point_again]) => [k, { point, reason, example, point_again }])),
});

export const DRAW_SETS: DrawSet[] = [
  {
    prompt: 'Are first impressions usually right?',
    status: 'draft',
    phrases: [
      'read the room', // 0
      'pick up on sth', // 1
      "Just because A doesn't mean B", // 2
      "There's some truth to sth, but…", // 3
      'be the exception, not the rule', // 4
      'take it for granted that…', // 5
    ],
    samples: {
      '0-1-2': {
        point: "I don't think first impressions are usually right. {{Just because}} someone seems quiet {{doesn't mean}} they're shy or unfriendly.",
        reason: "That's because a first meeting is usually a strange situation. A lot of people are nervous, and some are just trying to {{read the room}} before they talk.",
        example: "For example, when I started university, I thought my roommate didn't like me. Later I realised she was just good at {{picking up on}} how other people felt, so she listened first.",
        point_again: "So overall, I try not to judge people too quickly. The second or third meeting tells me much more.",
      },
      '0-1-3': {
        point: "{{There's some truth to}} the idea that first impressions matter, {{but}} I don't think they're usually right.",
        reason: "That's because in the first few minutes, we only see what people want to show us. It takes time to {{pick up on}} their real personality.",
        example: "For example, at my part-time job, I thought one manager was really cold. Then I saw how well she {{read the room}} in a difficult meeting and calmed everyone down. She was actually very kind.",
        point_again: "So overall, a first impression is a starting point, not a final answer.",
      },
      '0-1-4': {
        point: "I think first impressions are often wrong, and people who judge others correctly at first sight are {{the exception, not the rule}}.",
        reason: "That's because most of us aren't very good at {{picking up on}} small signals in a short time. We notice clothes and smiles, not feelings.",
        example: "For example, my best friend thought I was arrogant when we first met. I was just tired and didn't {{read the room}}, so I stayed quiet while everyone else was chatting.",
        point_again: "So overall, I'd give people a second chance before deciding who they are.",
      },
      '0-1-5': {
        point: "I don't think first impressions are usually right, even though many people {{take it for granted that}} they are.",
        reason: "That's because people act differently in new situations. Some people need time to {{read the room}} before they show their real personality.",
        example: "For example, in my first group project, one guy barely spoke. I thought he didn't care. But he {{picked up on}} problems in our plan that nobody else noticed, and he saved our presentation.",
        point_again: "So overall, I've learned to wait a bit before I judge someone.",
      },
      '0-2-3': {
        point: "{{There's some truth to}} first impressions, {{but}} I don't think we should trust them too much.",
        reason: "That's because {{just because}} a person is confident in the first meeting {{doesn't mean}} they're a good person or good at their job.",
        example: "For example, at the café where I worked, the most confident person in the interviews got hired. But he couldn't {{read the room}} with customers, and he was rude when the shop was busy. He left after two weeks.",
        point_again: "So overall, I'd say first impressions are useful, but they're only part of the story.",
      },
      '0-2-4': {
        point: "I think first impressions are usually wrong. People who get them right are {{the exception, not the rule}}.",
        reason: "That's because we decide too fast. {{Just because}} someone doesn't smile much {{doesn't mean}} they're unfriendly.",
        example: "For example, my cousin looks very serious, and new people are often scared of her. But she's the person who always {{reads the room}} at family dinners and changes the topic when someone feels uncomfortable.",
        point_again: "So overall, I try to judge people by what they do, not how they look at first.",
      },
      '0-2-5': {
        point: "I don't think first impressions are usually right, but a lot of people {{take it for granted that}} they are.",
        reason: "That's because {{just because}} someone is fun at a party {{doesn't mean}} they're a good friend in real life.",
        example: "For example, I once met a guy who was the funniest person there. He was great at {{reading the room}} and making everyone laugh. But when I needed help moving house, he never replied to my messages.",
        point_again: "So overall, I think we need time, not just one meeting, to really know someone.",
      },
      '0-3-4': {
        point: "{{There's some truth to}} first impressions, {{but}} I think they're right less often than we believe.",
        reason: "That's because people who can judge others quickly and correctly are {{the exception, not the rule}}. Most of us are just guessing.",
        example: "For example, my mom is really good at {{reading the room}}. She can tell in five minutes if a guest is uncomfortable. I'm not like that at all. I've been wrong about people many times.",
        point_again: "So overall, unless you have a special talent like my mom, it's better not to trust your first impression too much.",
      },
      '0-3-5': {
        point: "I think many people {{take it for granted that}} first impressions are right, and I don't really agree.",
        reason: "{{There's some truth to}} it, {{but}} first meetings often happen in situations where people can't relax, like a class or an interview.",
        example: "For example, on my first day at a new club, I was so nervous that I talked too much. I didn't {{read the room}} at all. Some people thought I was annoying, but now we're good friends.",
        point_again: "So overall, I think we should judge people after a few meetings, not just one.",
      },
      '0-4-5': {
        point: "I don't think first impressions are usually right. Being right about someone after one meeting is {{the exception, not the rule}}.",
        reason: "That's because we often {{take it for granted that}} people act the same everywhere. But everyone behaves differently with strangers.",
        example: "For example, my new manager seemed very strict in our first meeting. Later I saw that she can really {{read the room}}. When the team is stressed, she becomes much more relaxed and funny.",
        point_again: "So overall, I'd rather wait and see how people act in different situations.",
      },
      '1-2-3': {
        point: "{{There's some truth to}} the saying that first impressions matter, {{but}} I don't think they're usually right.",
        reason: "That's because {{just because}} we notice something quickly {{doesn't mean}} we understand it. We see the behaviour, not the reason behind it.",
        example: "For example, a classmate once seemed really rude to me because she didn't say hi. Later I {{picked up on}} the fact that she was having a hard time at home. She wasn't rude, just very tired.",
        point_again: "So overall, I try to be a bit more patient with people I've just met.",
      },
      '1-2-4': {
        point: "I think first impressions are usually wrong, and when they're right, it's {{the exception, not the rule}}.",
        reason: "That's because {{just because}} someone looks friendly {{doesn't mean}} they are. It's hard to see what's really going on in a short time.",
        example: "For example, a friend of mine is great at {{picking up on}} people's feelings, so her first impressions are often right. But most of us aren't like her. I usually notice the wrong things, like someone's clothes.",
        point_again: "So overall, I think most people should give others more time before judging them.",
      },
      '1-2-5': {
        point: "I don't think first impressions are usually right, but we often {{take it for granted that}} they are.",
        reason: "That's because {{just because}} someone makes a good first impression {{doesn't mean}} they'll be a good teammate or friend.",
        example: "For example, I once chose a group partner because she was so polite and well-dressed. But she didn't do her part. Another girl I'd ignored at first {{picked up on}} the problem and helped us finish on time.",
        point_again: "So overall, I've learned that what people do matters more than how they seem at first.",
      },
      '1-3-4': {
        point: "{{There's some truth to}} first impressions, {{but}} I think they're wrong more often than right.",
        reason: "That's because most people aren't good at {{picking up on}} small details in a short time. People who can do that are {{the exception, not the rule}}.",
        example: "For example, when I met my best friend, I thought she was too loud and a bit selfish. Now I know she's just very open, and she's one of the most generous people I know.",
        point_again: "So overall, I'd say a first impression is just a first guess.",
      },
      '1-3-5': {
        point: "I think we {{take it for granted that}} first impressions are reliable, but often they're not.",
        reason: "{{There's some truth to}} them, {{but}} people usually hide their nerves or their real feelings when they meet someone new.",
        example: "For example, my roommate seemed super calm when we first met. Weeks later, I {{picked up on}} how stressed she actually was about her exams. She was just good at hiding it.",
        point_again: "So overall, I don't think one meeting is enough to really know someone.",
      },
      '1-4-5': {
        point: "I don't think first impressions are usually right. Getting someone right in five minutes is {{the exception, not the rule}}.",
        reason: "That's because we often {{take it for granted that}} what we see is the whole person. But people are more complicated than that.",
        example: "For example, I thought a boy in my class was lazy because he was always late. Later I {{picked up on}} the fact that he worked a night shift to pay for school. I felt really bad about judging him.",
        point_again: "So overall, I try to ask questions before I make up my mind about someone.",
      },
      '2-3-4': {
        point: "{{There's some truth to}} first impressions, {{but}} I don't think they're usually right.",
        reason: "That's because {{just because}} someone acts a certain way once {{doesn't mean}} that's who they are. Everyone has bad days.",
        example: "For example, I met my teacher on a day when she was really sick, and she seemed cold and impatient. It turned out that day was {{the exception, not the rule}}. She's actually one of the warmest teachers I've had.",
        point_again: "So overall, I'd always give people a second chance.",
      },
      '2-3-5': {
        point: "Many people {{take it for granted that}} first impressions are right. {{There's some truth to}} that, {{but}} I don't fully agree.",
        reason: "That's because {{just because}} we feel sure about someone {{doesn't mean}} we're correct. Our feelings can be affected by things like their accent or their clothes.",
        example: "For example, I once thought a guy in my class wasn't very smart because he spoke slowly. Then he got the highest score in our exam.",
        point_again: "So overall, I think we should be careful with quick judgements.",
      },
      '2-4-5': {
        point: "I don't think first impressions are usually right, even though we often {{take it for granted that}} they are.",
        reason: "That's because {{just because}} someone seems nice {{doesn't mean}} they're honest. People who show their true self right away are {{the exception, not the rule}}.",
        example: "For example, I once met a salesperson who was super friendly and helpful. I trusted her and signed up for an expensive phone plan. Later I found out I didn't need half of it.",
        point_again: "So overall, first impressions can be useful, but we shouldn't trust them completely.",
      },
      '3-4-5': {
        point: "{{There's some truth to}} first impressions, {{but}} I think they're right less often than people believe.",
        reason: "That's because we {{take it for granted that}} people always act the way they did when we first met them. But how someone acts on one day might be {{the exception, not the rule}}.",
        example: "For example, on my first day at work, my colleague looked really angry. It turned out he'd just had an argument on the phone. He's normally very easygoing.",
        point_again: "So overall, I'd say first impressions are worth noticing, but not worth trusting completely.",
      },
    },
  },
  ...[study_alone, part_time_jobs, social_media_patience, online_classes, five_year_plan, learn_to_cook, quit_something, phones, travel_alone, live_with_parents, one_thing_or_many].map((d) => fromRows(d)),
];
