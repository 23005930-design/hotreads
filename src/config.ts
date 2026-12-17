// Every external link on the site lives here. Swap a placeholder in one place.
export const SITE = {
  name: 'HotReads',
  url: 'https://hotreads.vercel.app',
  promise: 'Hot topics. Deeper thoughts. English you can actually use.',
  promiseVi: 'Để tiếng Anh trở thành một cách bạn nói lên suy nghĩ của mình.',
  defaultOgImage: '/img/og-2.jpg',
  contactEmail: 'phanhoang.tuuyen5@gmail.com',
  // PLACEHOLDER: Uyên's photo. Drop the file in public/img/ and put its path here, e.g. '/img/uyen.jpg'.
  uyenPhoto: null as string | null,
  // Which article the home-page demo quotes. null = the newest article. Otherwise its slug, e.g. 'women-men-uterus'.
  heroArticle: 'suffer-to-be-creative' as string | null, // D049: home demo uses Creativity (approved phrases); Uterus is still a draft
  // Newsletter / email sign-up on or off. Founder paused it for the MVP on 17/12/2026: no sending or unsubscribe yet.
  // false hides the email block (home + end of articles), the hero button and the header "Nhận bài mới" buttons.
  // Code, Google Form, collected data and approved copy are all kept; set back to true to restore.
  newsletter: false,
};

export const LINKS = {
  zalo: 'https://zalo.me/g/tcitqerc0vqlw63t4yy0',
  emailForm:
    'https://docs.google.com/forms/d/e/1FAIpQLSfBJAES1OrCjVQrNDyy2O-e-6ThZBDADUvvI3kSkTozP8n16Q/viewform',
  // "Tôi quan tâm" button. For now the same form as emailForm (it has a question about the package).
  // Swap in a separate waiting-list form here if one is made later.
  interestForm:
    'https://docs.google.com/forms/d/e/1FAIpQLSfBJAES1OrCjVQrNDyy2O-e-6ThZBDADUvvI3kSkTozP8n16Q/viewform',
  threads: 'https://www.threads.com/@hotreads_hoe',
  threadsHandle: '@hotreads_hoe',
  // Zalo group for paid members. For now the same as the public group;
  // replace with a private group link once the first members join.
  memberZalo: 'https://zalo.me/g/tcitqerc0vqlw63t4yy0',
};

// An item with `children` gets an arrow and a drop-down list (hover on desktop, tap on phones).
export type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };
export const NAV: NavItem[] = [
  {
    href: '/bai-viet', label: 'Bài viết',
    children: [
      { href: '/bai-viet?chuyen-muc=hot', label: "What's Hot?" },
      { href: '/bai-viet?chuyen-muc=deep', label: 'Deep Reads' },
    ],
  },
  // D041 (17/12/2026): 'Luyện nói' (/luyen-noi) and 'Gói thành viên' (/goi-thanh-vien) are hidden for the MVP.
  { href: '/gioi-thieu', label: 'Giới thiệu' },
];
