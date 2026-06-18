import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { defaultStories } from '@/constants/default-templates'
import { StoryCategory } from '@/constants/enums'
import type { Story } from '@/types/story'
import { readStories, writeStories } from '@/db/story-db'

function migrateStories(stories: any[]): Story[] {
  return stories.map((story) => {
    if (story.memberId && !story.memberIds) {
      return { ...story, memberIds: [story.memberId] }
    }
    if (!story.memberIds) {
      return { ...story, memberIds: [] }
    }
    return story
  })
}

export const useStoryStore = defineStore('stories', () => {
  const stories = ref<Story[]>([])
  const activeCategory = ref<StoryCategory | 'ALL'>('ALL')
  const loading = ref(false)

  const filteredStories = computed(() =>
    activeCategory.value === 'ALL' ? stories.value : stories.value.filter((story) => story.category === activeCategory.value)
  )

  async function hydrate() {
    loading.value = true
    try {
      const stored = await readStories()
      if (stored.length) {
        const migrated = migrateStories(stored)
        const hasChanged = JSON.stringify(stored) !== JSON.stringify(migrated)
        stories.value = migrated
        if (hasChanged) await persist()
      } else {
        stories.value = defaultStories
        await persist()
      }
    } finally {
      loading.value = false
    }
  }

  async function persist() {
    await writeStories(stories.value)
  }

  async function saveStory(story: Story) {
    const existing = stories.value.some((item) => item.id === story.id)
    stories.value = existing ? stories.value.map((item) => (item.id === story.id ? story : item)) : [story, ...stories.value]
    await persist()
  }

  function byMember(memberId: string) {
    return stories.value.filter((story) => story.memberIds.includes(memberId))
  }

  return { stories, activeCategory, filteredStories, loading, hydrate, persist, saveStory, byMember }
})
