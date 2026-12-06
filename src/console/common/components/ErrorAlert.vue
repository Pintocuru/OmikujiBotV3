<!-- src/console/common/components/ErrorAlert.vue -->
<!-- 操作の失敗などのエラー表示。メッセージは default スロットに入れる -->
<template>
  <div role="alert" class="alert alert-error py-2 text-sm">
    <span class="break-all"><slot /></span>
  </div>
</template>
