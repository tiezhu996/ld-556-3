<template>
  <section class="page-grid">
    <div class="page-heading"><p>家族故事</p><h1>按分类和时间整理家族记忆</h1></div>
    <n-space justify="space-between">
      <n-tabs v-model:value="activeCategory" type="segment">
        <n-tab name="ALL">全部</n-tab>
        <n-tab v-for="(label, value) in storyCategoryLabels" :key="value" :name="value">{{ label }}</n-tab>
      </n-tabs>
      <n-switch v-model:value="timelineMode"><template #checked>时间线</template><template #unchecked>卡片</template></n-switch>
    </n-space>
    <TimelineView v-if="timelineMode" :items="timelineItems" />
    <div v-else class="story-grid">
      <article v-for="item in filteredStories" :key="item.id" class="story-card">
        <n-tag>{{ storyCategoryLabels[item.category] }}</n-tag>
        <h2>{{ item.title }}</h2>
        <p>{{ item.content }}</p>
        <time>{{ item.date }}</time>
        <div class="story-members">
          <span v-for="memberId in item.memberIds" :key="memberId" class="member-tag">{{ getMemberName(memberId) }}</span>
        </div>
      </article>
    </div>
    <section class="panel"><h2>撰写故事</h2><n-form :model="form" label-placement="top"><n-form-item label="标题"><n-input v-model:value="form.title" placeholder="故事标题" /></n-form-item><n-form-item label="正文"><n-input v-model:value="form.content" type="textarea" placeholder="故事正文" /></n-form-item><n-form-item label="分类"><n-select v-model:value="form.category" :options="categoryOptions" /></n-form-item><n-form-item label="相关家人"><n-select v-model:value="form.memberIds" multiple :options="memberOptions" placeholder="请选择相关家人" /></n-form-item></n-form><n-button type="primary" @click="submit">保存故事</n-button></section>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import TimelineView from '@/components/common/TimelineView.vue'
import { useStory } from '@/hooks/useStory'
import { useFamily } from '@/hooks/useFamily'
import { StoryCategory, storyCategoryLabels } from '@/constants/enums'

const { hydrate, saveStory, activeCategory, filteredStories } = useStory()
const { members, hydrate: hydrateFamily, getById } = useFamily()
const timelineMode = ref(false)
const categoryOptions = Object.entries(storyCategoryLabels).map(([value, label]) => ({ value, label }))
const memberOptions = computed(() => members.value.map((member) => ({ label: member.name, value: member.id })))
const form = reactive({ title: '', content: '', category: StoryCategory.MEMORY, memberIds: [] as string[] })
const timelineItems = computed(() => filteredStories.value.map((item) => ({ id: item.id, title: item.title, description: item.content, date: item.date })))

function getMemberName(memberId: string) {
  const member = getById(memberId)
  return member ? member.name : memberId
}

async function submit() {
  await saveStory({ id: crypto.randomUUID(), authorId: 'user', memberIds: form.memberIds, title: form.title || '未命名故事', content: form.content, mediaUrls: [], category: form.category, date: new Date().toISOString().slice(0, 10), isPublic: true })
  form.title = ''
  form.content = ''
  form.memberIds = []
}

onMounted(async () => {
  await Promise.all([hydrate(), hydrateFamily()])
})
</script>
