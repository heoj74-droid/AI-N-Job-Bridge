const activities = [
  {
    course: 'photo-card',
    words: ['사진', '엽서', '촬영'],
    activity: '산책 사진으로 디지털 엽서 만들기',
    first_step: '직접 찍은 사진 한 장을 고르고, 사진에 담긴 순간을 한 문장으로 적어 보세요.',
    sample: '엽서 예시 · 꽃 사진과 “동네 산책길에서 만난 봄을 전합니다”라는 문구를 담아요.',
  },
  {
    course: 'recipe',
    words: ['요리', '반찬', '레시피'],
    activity: '생활 요리 레시피 카드 만들기',
    first_step: '자주 만드는 반찬 한 가지의 재료와 순서를 세 단계로 적어 보세요.',
    sample: '감자조림 카드 · 감자 썰기, 간장 양념으로 조리기, 마지막에 깨 뿌리기.',
  },
  {
    course: 'sewing',
    words: ['공예', '재봉', '뜨개', '소품'],
    activity: '손으로 만든 소품 소개 카드 만들기',
    first_step: '소품 한 가지를 골라 소재와 쓰임을 한 줄씩 적어 보세요.',
    sample: '손바느질 컵받침 · 자투리 천으로 만들었어요. 머그잔 아래에 놓기 좋아요.',
  },
  {
    course: 'local',
    words: ['글쓰기', '이야기', '봉사', '지역'],
    activity: '동네 이야기 한 편 만들기',
    first_step: '기억에 남는 사람이나 장소를 골라 인상 깊었던 장면을 적어 보세요.',
    sample: '동네 소식 한 줄 · 토요일 아침 시장 입구에서 갓 나온 두부를 만날 수 있어요.',
  },
]

export function hostedRecommendation(story: string) {
  const matches = activities.map(({words, ...result}) => ({
    ...result,
    evidence: words.filter(word => story.includes(word)),
  }))
  const best = matches.sort((a, b) => b.evidence.length - a.evidence.length)[0]
  if (!best.evidence.length) {
    return {
      course: 'ai-first',
      activity: '내 관심사로 AI 질문 카드 만들기',
      evidence: [],
      first_step: '즐기는 일을 한 가지 떠올리고 더 알고 싶은 점을 질문으로 적어 보세요.',
      sample: '질문 카드 · 스마트폰으로 일주일의 산책 기록을 어떻게 정리할까요?',
    }
  }
  if (story.includes('집에서')) {
    best.evidence.push('집에서')
    best.first_step += ' 집에서 스마트폰이나 종이로 시작할 수 있어요.'
  }
  const budget = ['돈을 많이 들이지', '무료', '비용'].find(word => story.includes(word))
  if (budget) {
    best.evidence.push(budget)
    best.first_step += ' 처음에는 이미 가진 재료와 도구를 써 보세요.'
  }
  return best
}
