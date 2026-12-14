// src/generator/scripts/EventProcess/OmikujiControlProcessor.ts
import { OmikujiItemControlType, OmikujiItemType } from '@/types/OmikujiData/'
import { OmikenCommentType } from '@/types/OmikenComment'
import { OmikujiProcessor } from '@/generator/scripts/EventProcess/OmikujiProcessor'
import { showControlNotice } from '@/generator/scripts/Notice/showNotice'

/**
 * 'scenario' 以外の kind (control: return / continue) を処理するクラス
 * (コメント以外のイベントは OmikujiProcessor.executeOmikuji が、評価ブロックと通知を同じ順で処理する)
 * @param omiken variable 内の <<user>> 等のプレースホルダー解決に使用
 */
export class OmikujiControlProcessor {
  /**
   * @returns 'scenario' なら null / return なら true / continue なら false
   */
  process(item: OmikujiItemType, omiken?: OmikenCommentType): boolean | null {
    switch (item.kind) {
      // 通常ステップ (BOTメッセージ送信) は対象外
      case 'scenario':
        return null

      // 処理の流れを制御する (return / continue)
      case 'control':
        return this.processControl(item, omiken)
    }
  }

  private processControl(item: OmikujiItemControlType, omiken?: OmikenCommentType): boolean {
    // 評価ブロック {{ }} を評価
    if (item.variable.trim()) new OmikujiProcessor().evaluateControlVariable(item.variable, omiken)

    // 通知 (即時表示。title が空なら出さない)
    showControlNotice(item.notice)

    switch (item.command) {
      // 処理を終了する
      case 'return':
        return true

      // 次のイベントへ進む
      case 'continue':
        return false
    }
  }
}
