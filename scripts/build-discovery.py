#!/usr/bin/env python3
"""Generate localized metadata from the public HTML. Run after the page builders.

No browser, network, third-party packages, timestamps or Git history are needed.
Only the head is edited. Use --check to detect drift without writing anything.
"""
import argparse
from collections import defaultdict
from datetime import date
from html import escape, unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import struct
from urllib.parse import quote, urljoin

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://jackyme.github.io/ai-knowledge-base/'
BRANDS = {'zh': 'AI 知识库', 'en': 'AI Knowledge Base', 'ja': 'AI ナレッジベース', 'ko': 'AI 지식 베이스'}
OG_LANG = {'zh': 'zh_CN', 'en': 'en_US', 'ja': 'ja_JP', 'ko': 'ko_KR'}

# Older translations have inconsistent titles, outdated counts and promotional
# blurbs. Give each tutorial an editorial synopsis in its actual language.
# Entries follow the order of BRANDS. New guides can supply their own metadata.
GUIDES = {
    'index': (
        ('AI 知识库 · 从提问到项目实战', '用真实任务学习 AI。练习写提示词、核对资料、分析表格和制作网页，查找 Codex、Claude Code 的配置与排错方法。'),
        ('AI Knowledge Base · Practical guides and projects', 'Learn by writing prompts, checking sources, analysing a spreadsheet or building a web page. Find setup and troubleshooting guides for Codex and Claude Code.'),
        ('AI ナレッジベース · 仕事と開発の実践ガイド', 'プロンプトの書き方、資料の照合、表計算、Web 制作を実例で学びます。Codex と Claude Code の設定やエラーの対処法も調べられます。'),
        ('AI 지식 베이스 · 업무와 개발 실습', '프롬프트 작성부터 출처 확인, 표 분석, 웹페이지 제작까지 예제로 익히세요. Codex와 Claude Code 설정 방법과 오류 해결 절차도 찾아볼 수 있습니다.'),
    ),
    'codex-guide': (
        ('Codex 使用指南', '从阅读清单网页开始，学习 Codex 的安装、换号、模型接入与故障定位。按任务选择 Skydive 语音操控、Persistent 或 Your dot。'),
        ('Codex guide', 'Build a reading list, configure Codex, change accounts and test a model provider. Compare Skydive, task voice, Persistent mode and Your dot.'),
        ('Codex 利用ガイド', '読書リストを作りながら、Codex の設定、アカウント切り替え、モデル接続を確認します。Skydive、音声対話、Persistent、Your dot の使い分けも解説します。'),
        ('Codex 사용 가이드', '독서 목록을 만들며 Codex 설정, 계정 전환, 모델 연결과 오류 해결을 익히세요. Skydive, 음성 대화, Persistent, Your dot의 용도를 비교합니다.'),
    ),
    'claude-code-guide': (
        ('Claude Code 使用指南', '用阅读清单和折扣计算项目练习 Claude Code。核对登录身份、settings.json 和 CLAUDE.md，切换模型，再用测试验证改动。'),
        ('Claude Code guide', 'Work through a reading list and an existing project. Check Claude Code settings, account access, project rules, model providers and regression tests.'),
        ('Claude Code 利用ガイド', '読書リストの作成と既存コードの修正を通じて、Claude Code の設定、認証、プロジェクトの指示、モデル切り替え、テストを学びます。'),
        ('Claude Code 사용 가이드', '독서 목록과 기존 코드 수정 예제로 Claude Code의 계정 인증, 설정 파일, 프로젝트 규칙, 모델 전환과 회귀 테스트를 익히세요.'),
    ),
    'ai-leverage-guide': (
        ('AI 入门与应用方法', '用一次阅读分享会练习整理会议记录、写通知和核对人数。比较两份回答，找出被误写成决定的建议。'),
        ('Getting started with AI', 'Turn meeting notes into a checklist and a notice. Learn how to check facts, flag missing details and adapt the same input for different readers.'),
        ('AI の始め方と活用例', '会議メモを作業リストと案内文にまとめます。決定と提案を区別し、事実や不足情報を確認して読み手に合わせて書き直します。'),
        ('처음 시작하는 AI 활용법', '회의 메모를 할 일 목록과 안내문으로 바꿔 보세요. 확정 사항과 제안을 구분하고 빠진 내용을 확인한 뒤 독자에 맞춰 수정합니다.'),
    ),
    'ai-capability-expansion': (
        ('用 AI 学会一项新技能', '用网页和数据库保存报名人数。先在浏览器里试，再用独立练习理解重复提交、保存失败和旧消息晚到。'),
        ('Learning new technical skills with AI', 'Use a small project to apply familiar techniques in a new field. Compare approaches, test the result and identify where an analogy breaks down.'),
        ('AI で新しい技術を学ぶ', '小さな開発課題を使って、得意な分野の考え方を別の分野に応用します。どこまで応用できるかを検証し、次の練習を決めます。'),
        ('AI와 함께 새로운 기술 익히기', '작은 개발 과제에 기존 지식을 적용하고 결과를 검증합니다. 다른 분야에서도 통하는 원칙과 새로 배울 부분을 구분해 보세요.'),
    ),
    'prompt-context-engineering': (
        ('提示词与上下文工程', '对照两种提问方式，用同一份会议记录检验提示词。学习如何提供文件、限制资料范围、指定输出格式并测试错误样本。'),
        ('Prompt and context engineering', 'Compare prompts on the same source material. Set output requirements, choose relevant documents and test how a change affects difficult examples.'),
        ('プロンプトとコンテキストの設計', '同じ資料に異なる指示を与えて結果を比較します。参照範囲や出力形式を決め、失敗例を使って指示の改善を確かめます。'),
        ('프롬프트와 컨텍스트 설계', '같은 자료로 질문을 바꿔 가며 답변을 비교합니다. 참조할 문서와 출력 형식을 정하고 실패 사례를 다시 시험해 보세요.'),
    ),
    'ai-browser-computer-use': (
        ('AI 浏览器与桌面操作实战', '从搜索、返回和切换页面开始，学习让助手复现浏览器问题。用同一份网页在手机和电脑上检查内容、操作与保存结果。'),
        ('Browser and desktop testing with AI', 'Reproduce a browser issue step by step. Check search, navigation and controls, then turn the sequence into a repeatable test.'),
        ('AI によるブラウザーとデスクトップの操作', '検索、画面の移動、ボタン操作を通じてブラウザーの問題を再現し、同じ結果を繰り返し確認できるテストにまとめます。'),
        ('AI 브라우저와 데스크톱 조작', '검색과 페이지 이동, 버튼 동작을 직접 시험합니다. 브라우저 문제를 재현하고 같은 결과를 다시 확인할 수 있는 테스트를 만드세요.'),
    ),
    'ai-ui-design-collab': (
        ('从 UI 设计稿到代码', '以商品页的加购按钮为例，检查设计变量、组件复用、交互状态和窄屏显示，把设计要求写成可执行的验收步骤。'),
        ('Turning UI designs into code', 'Map a design to existing components and design tokens. Test the add-to-cart flow, including slow responses, failures and narrow screens.'),
        ('UI デザインをコードに落とし込む', 'デザイン変数を既存のコンポーネントに対応付け、カートに追加するときの遅延や失敗、狭い画面での表示を確認します。'),
        ('UI 디자인을 코드로 구현하기', '디자인 변수를 기존 컴포넌트에 연결합니다. 장바구니 버튼의 응답 지연, 실패와 재시도, 작은 화면에서의 동작을 확인하세요.'),
    ),
    'android-crash-anr': (
        ('Android 崩溃与 ANR 排查', '从异常堆栈、线程状态、版本和源码定位 Android 崩溃与 ANR。区分已证实的触发条件和需要复查的线索。'),
        ('Android crash and ANR investigation', 'Read Android stack traces and thread snapshots, investigate native crashes, and use test cases to verify a suspected cause.'),
        ('Android のクラッシュと ANR の調査', 'Android の例外ログやスレッドの状態から、クラッシュと ANR の原因を絞り込みます。ネイティブコードの調査と再現テストも扱います。'),
        ('Android 크래시와 ANR 분석', '예외 로그와 스레드 상태를 읽고 Android 크래시와 ANR의 원인을 좁힙니다. 네이티브 오류와 재현 테스트도 살펴보세요.'),
    ),
    'antigravity-usage': (
        ('Antigravity 实战指南', '先在练习项目中复现清空搜索时筛选条件丢失的问题，再用断言检查修复结果。按需查阅安装、权限、模型与命令。'),
        ('Antigravity guide', 'Choose a desktop, CLI or IDE workflow, sign in and check permissions. Learn how to verify a task and diagnose common failures.'),
        ('Antigravity 実践ガイド', 'デスクトップ、CLI、IDE の使い分けから、ログイン、権限の確認、実行結果の検証、エラーへの対処までを学びます。'),
        ('Antigravity 사용 가이드', '데스크톱, CLI, IDE 중 작업 환경을 고르고 로그인과 권한을 확인합니다. 실행 결과를 검증하고 오류를 해결하는 순서를 익히세요.'),
    ),
    'env-auth-clinic': (
        ('Codex 与 Claude Code 环境和登录排错', '命令找不到、换号后仍走旧账号或配置没有生效时，从报错入口检查路径、身份、供应商与覆盖顺序。'),
        ('Codex and Claude Code login troubleshooting', 'Diagnose a missing command, account mismatch or ignored setting. Trace the active executable, credentials and configuration in the failing environment.'),
        ('Codex と Claude Code の環境設定とログイン障害', 'コマンドが見つからない場合や設定が反映されない場合に、実行場所、ログイン中のアカウント、設定の優先順位を調べます。'),
        ('Codex와 Claude Code 로그인 및 환경 문제 해결', '명령을 찾지 못하거나 계정과 설정이 바뀌지 않을 때 실행 위치, 로그인 상태와 설정 우선순위를 확인하세요.'),
    ),
    'google-ai-ecosystem': (
        ('Google AI 工作指南', '用 Gemini Notebook 核对会议资料和引用，在 Canvas 中制作可筛选的任务看板，再用 Gemini API 检查结构化输出。'),
        ('Google AI for research and prototypes', 'Check conflicting notes with Gemini Notebook, trace the evidence for each decision and test a filterable task board. Try the Gemini API examples.'),
        ('Google AI で資料の検証と試作', 'Gemini Notebook で会議資料を照合し、決定の根拠を確認します。タスクの絞り込みや Gemini API の使い方も試せます。'),
        ('Google AI로 자료 검증과 시제품 만들기', 'Gemini Notebook에서 회의 자료와 결정의 근거를 대조하세요. 작업 보드에서 상태 필터를 시험하고 Gemini API 예제를 확인합니다.'),
    ),
    'gpt-image-guide': (
        ('GPT 图像生成与编辑', '用活动海报和商品图练习提示词、构图、文字排版与局部修改，逐步核对图像是否符合使用场景。'),
        ('GPT image generation and editing', 'Create a prompt for a poster or product image. Check typography, composition and visual consistency, then revise one detail at a time.'),
        ('GPT 画像生成と編集', 'ポスターや商品画像のプロンプトを作り、文字の配置、構図、スタイルの統一を確認して、部分ごとに修正します。'),
        ('GPT 이미지 생성과 편집', '포스터와 상품 이미지 프롬프트를 작성하고 글자 배치, 구도와 스타일의 일관성을 검토한 뒤 부분별로 수정하세요.'),
    ),
    'grok-ecosystem-guide': (
        ('Grok 使用指南', '用 X 搜索核对原帖、日期和证据。根据任务选择 Grok 对话、Bot、Grok Build 或 API，并检查实际结果。'),
        ('Grok search, coding and API guide', 'Verify a claim against original posts on X. Choose between Grok chat, Grok Bot, Grok Build and API calls, and check the results.'),
        ('Grok の検索・開発・API ガイド', 'X の元の投稿に戻って情報を検証します。用途に合わせてチャット、Grok Bot、Grok Build、API を選び、結果を確かめます。'),
        ('Grok 검색과 개발 및 API 활용법', 'X에서 원문을 찾아 주장을 검증합니다. 작업에 따라 Grok 채팅, Grok Bot, Grok Build와 API를 선택하고 결과를 확인하세요.'),
    ),
    'ops-basics': (
        ('服务器、网络与部署', '用本地开放日公告练习修改网页、检查版本和回退。通过浏览器、端口和文件路径判断为什么访问不到新页面。'),
        ('Servers, networking and deployment', 'Preview a local page and verify a release. Diagnose stale content by checking ports, file paths and the version served, then practise rolling back.'),
        ('サーバー・ネットワーク・デプロイの基礎', 'ローカルページのプレビューと公開を試します。ポート、パス、表示中の版を確認し、更新が反映されない原因と切り戻し方を学びます。'),
        ('서버와 네트워크 및 배포 기초', '로컬 페이지를 미리 보고 배포 버전을 확인합니다. 포트와 파일 경로를 추적해 변경 사항이 보이지 않는 원인을 찾고 이전 버전으로 복원하세요.'),
    ),
    'pencil-claude-code-best-practices': (
        ('pen.dev 与 Claude Code 设计实战', '把 .pen 画布中的选区交给 Claude Code，核对组件、变量和设计约束，再对照预览检查实现。'),
        ('Designing with pen.dev and Claude Code', 'Connect a .pen canvas to Claude Code. Share a selection, reuse existing components and compare the implementation with the design.'),
        ('pen.dev と Claude Code のデザイン実践', '.pen キャンバスの選択範囲を Claude Code に伝え、コンポーネントと変数を再利用しながら実装をデザインと照合します。'),
        ('pen.dev와 Claude Code 디자인 실습', '.pen 캔버스의 선택 영역을 Claude Code에 전달합니다. 컴포넌트와 변수를 재사용하고 구현 결과를 원본 디자인과 비교하세요.'),
    ),
    'pencil-docs-zh': (
        ('pen.dev 操作与故障速查', '查阅 pen.dev 的安装、登录、MCP 连接、.pen 文件、变量与组件复用、导出和常见故障排查步骤。'),
        ('pen.dev setup and troubleshooting', 'Set up pen.dev, connect an AI tool through MCP and work with .pen files. Look up variables, components, exports and common errors.'),
        ('pen.dev の操作とトラブル対処', 'pen.dev の導入と MCP 接続を確認します。.pen ファイル、変数、コンポーネント、書き出し、エラーの対処法を調べられます。'),
        ('pen.dev 설정과 문제 해결', 'pen.dev를 설치하고 MCP로 연결하세요. .pen 파일과 변수, 컴포넌트 사용법, 내보내기와 오류 해결 방법을 찾아보세요.'),
    ),
    'toolchain-changelog': (
        ('AI 工具更新与升级检查', '从官方发布记录找出影响当前任务的变化。核对版本、适用范围和迁移日期，用相同输入验证升级结果并准备回退。'),
        ('AI tool updates and migration checks', 'Check release notes for changes that affect your setup. Compare versions and rollout dates, test the same task and plan a rollback.'),
        ('AI ツールの更新情報と移行手順', '公式の更新履歴から、作業に影響する変更を探します。対象バージョンや移行日を調べ、更新後の動作と切り戻し手順を確認します。'),
        ('AI 도구 업데이트와 이전 절차', '공식 릴리스 기록에서 작업에 영향을 주는 변경 사항을 찾으세요. 적용 버전과 날짜를 대조하고 업데이트 결과와 복원 절차를 점검합니다.'),
    ),
    'workshop': (
        ('AI 办公与学习实战', '把开放日的 54 条原始记录清洗成 50 条有效报名，核算到场率并制作三页汇报。提供原表、清洗结果和可编辑汇报稿。'),
        ('AI for work and study', 'Clean 54 registration records, check attendance rates and prepare three slides. Download the raw and cleaned CSV files and the editable report.'),
        ('仕事と学習の AI 実習', 'イベントの申込記録 54 件を整理し、来場率を計算して報告を 3 枚にまとめます。元の CSV、整理後の表、編集できる報告書をダウンロードできます。'),
        ('AI 업무와 학습 실습', '행사 신청 기록 54건을 정리해 참석률을 계산하고 발표 자료 세 장을 만드세요. 원본과 정리한 CSV, 편집할 수 있는 보고서를 제공합니다.'),
    ),
}

# The translated Docker lessons predate the hands-on Chinese edition. Their
# examples differ (e.g. Node.js in lesson 18), so keep distinct titles and copy.
DOCKER = {
    '01-intro': (
        ('When an app runs on just one machine', 'See how missing libraries and mismatched runtimes break a software handoff, and where containers help.'),
        ('自分の PC だけで動く理由', '別の環境では動かないアプリを例に、依存ライブラリや実行環境の違いとコンテナの役割を学びます。'),
        ('내 컴퓨터에서만 실행되는 이유', '라이브러리와 실행 환경 차이로 앱이 다른 컴퓨터에서 멈추는 사례를 통해 컨테이너의 역할을 살펴봅니다.'),
    ),
    '02-what-is-docker': (
        ('How a container packages an application', 'Use a shipping example to understand how an application travels with its dependencies between environments.'),
        ('コンテナがまとめて運ぶもの', '輸送用コンテナを例に、アプリケーションと依存関係をまとめて別の環境に移す仕組みを学びます。'),
        ('컨테이너가 앱을 포장하는 방법', '운송용 컨테이너에 빗대어 애플리케이션과 의존성을 함께 묶고 다른 환경으로 옮기는 원리를 설명합니다.'),
    ),
    '03-vm-vs-container': (
        ('Virtual machines and containers', 'Compare the operating system, kernel and resource requirements of a virtual machine and a container.'),
        ('仮想マシンとコンテナの違い', 'OS、カーネル、必要なリソースを比べ、仮想マシンとコンテナがそれぞれ何を分離するか確認します。'),
        ('가상 머신과 컨테이너의 차이', '운영체제, 커널과 자원 사용 방식을 비교하고 가상 머신과 컨테이너가 각각 무엇을 분리하는지 알아봅니다.'),
    ),
    '04-core-components': (
        ('Client, daemon and registry', 'Follow a pull or run request from the Docker client to the daemon and image registry.'),
        ('クライアント、デーモン、レジストリ', 'イメージの取得とコンテナの起動を例に、Docker CLI からデーモン、レジストリまでの処理を追います。'),
        ('클라이언트, 데몬과 레지스트리', '이미지를 내려받고 컨테이너를 실행하는 과정을 따라가며 Docker CLI, 데몬과 레지스트리의 역할을 구분합니다.'),
    ),
    '05-windows-setup': (
        ('Windows setup with WSL', 'Check virtualization, set up WSL and Docker Desktop, and verify the installation with hello-world.'),
        ('Windows と WSL でのセットアップ', '仮想化の設定、WSL と Docker Desktop の導入手順を確認し、hello-world で動作を確かめます。'),
        ('Windows와 WSL 설치', '가상화 설정을 점검하고 WSL과 Docker Desktop을 설치한 뒤 hello-world를 실행해 확인합니다.'),
    ),
    '06-mac-linux-setup': (
        ('Setup on macOS and Linux', 'Choose the macOS or Linux installation path and check that the Docker service responds to client commands.'),
        ('macOS と Linux での導入', '環境に合わせて Docker を導入し、クライアントからサービスを利用できるか確認します。'),
        ('macOS와 Linux 설치', '운영체제에 맞는 설치 방법을 선택하고 Docker 서비스가 명령에 응답하는지 확인합니다.'),
    ),
    '07-registry-mirror': (
        ('Image pulls and registry mirrors', 'Investigate a slow image pull, check the registry configuration and verify the result after a change.'),
        ('イメージ取得とミラー設定', 'イメージの取得に時間がかかる原因を調べ、レジストリのミラー設定と変更後の状態を確認します。'),
        ('이미지 다운로드와 레지스트리 미러', '이미지 다운로드가 느린 원인을 찾고 레지스트리 미러 설정과 변경 결과를 확인합니다.'),
    ),
    '08-hello-world': (
        ('Running hello-world', 'Run hello-world and follow the image download, container creation, output and exit. Check the resulting container list.'),
        ('hello-world の実行', 'イメージの取得からコンテナの作成、メッセージの表示、終了までを追い、実行後の一覧を確認します。'),
        ('hello-world 실행', '이미지를 받고 컨테이너를 만든 뒤 메시지를 출력하고 종료하는 과정과 실행 후 목록을 확인합니다.'),
    ),
    '09-run-detached': (
        ('Run Nginx in the background', 'Use detached mode and a published port to serve an Nginx page. Verify it in a browser.'),
        ('Nginx をバックグラウンドで起動', 'コンテナ名と公開ポートを設定して Nginx を起動し、ブラウザーからアクセスできるか確かめます。'),
        ('Nginx 백그라운드 실행', '컨테이너 이름과 포트를 지정하고 백그라운드에서 Nginx를 실행한 뒤 브라우저로 페이지를 엽니다.'),
    ),
    '10-lifecycle-cmds': (
        ('Container states and lifecycle commands', 'Compare creating, starting, stopping, restarting and removing a container. Check the state after each command.'),
        ('コンテナの状態と操作コマンド', '作成、起動、停止、再起動、削除のコマンドを比較し、実行するたびにコンテナの状態を確認します。'),
        ('컨테이너 상태와 수명 주기', '컨테이너 생성, 시작, 중지, 재시작과 삭제 명령을 비교하고 상태 변화를 확인합니다.'),
    ),
    '11-exec-into': (
        ('Inspect a running container with docker exec', 'Open a shell in a running container or run a single diagnostic command to check the configuration.'),
        ('docker exec で実行中のコンテナを調べる', '実行中のコンテナでシェルを開く方法と、確認用のコマンドを一つだけ実行する方法を試します。'),
        ('docker exec로 실행 중인 컨테이너 점검', '실행 중인 컨테이너에서 셸을 열거나 진단 명령 하나를 실행해 설정을 확인합니다.'),
    ),
    '12-logs-detective': (
        ('Reading logs with docker logs', 'Review previous messages, follow new output and locate the log source for a container.'),
        ('docker logs でログを調べる', '過去のメッセージを読み、新しい出力を追跡し、コンテナのログが保存される場所を確認します。'),
        ('docker logs로 로그 읽기', '컨테이너의 이전 메시지와 새 출력을 확인하고 로그가 저장된 위치를 찾습니다.'),
    ),
    '13-resource-limits': (
        ('CPU and memory limits', 'Set CPU and memory limits on a container and compare the configuration with observed resource usage.'),
        ('CPU とメモリの制限', 'コンテナで使える CPU とメモリに上限を設定し、設定値と実際の使用量を比較します。'),
        ('CPU와 메모리 사용량 제한', '컨테이너의 CPU와 메모리 사용 한도를 설정하고 실제 사용량과 비교합니다.'),
    ),
    '14-healthcheck': (
        ('Container health checks', 'Define a health check and inspect its result to see when a running container is ready to serve requests.'),
        ('コンテナのヘルスチェック', '稼働中のサービスがリクエストを処理できるか、ヘルスチェックを設定して結果を確認します。'),
        ('컨테이너 상태 검사', '상태 검사 명령을 설정하고 결과를 확인해 실행 중인 서비스가 요청을 처리할 준비가 됐는지 판단합니다.'),
    ),
    '15-why-dockerfile': (
        ('Repeatable builds with Dockerfile', 'Compare a manual container snapshot with a Dockerfile that records how to rebuild an image.'),
        ('Dockerfile でビルド手順を残す', 'コンテナを手作業で保存する方法と Dockerfile でビルド手順を記述する方法を比較します。'),
        ('Dockerfile로 빌드 절차 기록', '컨테이너를 수동으로 저장하는 방법과 Dockerfile에 이미지 빌드 절차를 기록하는 방법을 비교합니다.'),
    ),
    '16-dockerfile-syntax': (
        ('Dockerfile instructions', 'Read a Dockerfile line by line. Identify the base image, working directory, copied files, build commands and startup command.'),
        ('Dockerfile の命令を読む', 'ベースイメージ、作業ディレクトリ、コピーするファイル、ビルドと起動の命令を一行ずつ確認します。'),
        ('Dockerfile 명령어 읽기', '기본 이미지와 작업 경로, 복사할 파일, 빌드와 시작 명령을 Dockerfile에서 한 줄씩 확인합니다.'),
    ),
    '17-dockerignore': (
        ('Build context and .dockerignore', 'Choose what to exclude from a build. Test .dockerignore patterns for frontend, Python and Java projects.'),
        ('ビルド対象と .dockerignore', 'フロントエンド、Python、Java の例から、ビルドに不要なファイルを除外するパターンを確認します。'),
        ('빌드 컨텍스트와 .dockerignore', '프런트엔드, Python과 Java 프로젝트별 예제로 빌드에서 제외할 파일과 패턴을 확인합니다.'),
    ),
    '18-build-practice': (
        ('Packaging a Node.js web application', 'Prepare a small Node.js project, build its image, run the container and check a new version.'),
        ('Node.js アプリをイメージ化する', '小さな Node.js プロジェクトを用意し、イメージのビルド、コンテナの起動、更新の確認を実践します。'),
        ('Node.js 웹 앱 이미지 만들기', '작은 Node.js 프로젝트를 준비해 이미지를 빌드하고 컨테이너를 실행한 뒤 변경된 버전을 확인합니다.'),
    ),
    '19-layer-caching': (
        ('Image layers and build cache', 'Trace which layers rebuild after a file change and order Dockerfile instructions to reuse cached work.'),
        ('イメージのレイヤーとビルドキャッシュ', 'ファイルを更新するとどのレイヤーから再ビルドされるか調べ、キャッシュを活用できる命令の順番を考えます。'),
        ('이미지 레이어와 빌드 캐시', '파일을 고쳤을 때 어떤 레이어부터 다시 빌드하는지 확인하고 캐시를 재사용하도록 명령 순서를 조정합니다.'),
    ),
    '20-frontend-deploy': (
        ('Deploying Vue or React with Nginx', 'Build frontend assets in a separate stage and configure Nginx to handle a page refresh on a client-side route.'),
        ('Vue・React と Nginx のデプロイ', 'フロントエンドのビルドと配信を分け、画面を再読み込みしたときの 404 エラーを Nginx の設定で解決します。'),
        ('Nginx로 Vue와 React 배포하기', '프런트엔드 빌드와 배포 단계를 분리하고 새로고침할 때 발생하는 404 오류를 Nginx 설정으로 해결합니다.'),
    ),
    '21-multi-stage': (
        ('Multi-stage builds', 'Compare the build and runtime stages of a Dockerfile. Use Go and Java examples to decide which artifacts to copy.'),
        ('マルチステージビルド', 'Go と Java の例でビルド段階と実行段階を比較し、最終イメージに必要な成果物を選びます。'),
        ('멀티 스테이지 빌드', 'Go와 Java 예제로 빌드 단계와 실행 단계를 비교하고 최종 이미지에 복사할 결과물을 고릅니다.'),
    ),
    '22-ephemeral-data': (
        ('Container removal and data loss', 'Inspect the writable layer, compare stopping and removing a container, and choose how to retain application data.'),
        ('コンテナの削除とデータの保持', '書き込み可能なレイヤーの仕組みを調べ、停止と削除でデータの扱いがどう変わるか比較します。'),
        ('컨테이너 삭제와 데이터 보존', '쓰기 가능한 레이어를 살펴보고 컨테이너 중지와 삭제가 데이터에 미치는 영향을 비교합니다.'),
    ),
    '23-volumes': (
        ('Named and anonymous volumes', 'Create and inspect volumes, then use a MySQL example to see how data can outlive a container.'),
        ('名前付きボリュームと匿名ボリューム', 'ボリュームの作成と確認を行い、MySQL を例にコンテナを置き換えてもデータを残す方法を試します。'),
        ('이름 있는 볼륨과 익명 볼륨', '볼륨을 만들고 상태를 확인해 보세요. MySQL 예제로 컨테이너를 바꿔도 데이터를 유지하는 방법을 익힙니다.'),
    ),
    '24-bind-mounts': (
        ('Bind mounts for development', 'Map a host directory into a container and test how the Node.js application responds to local source edits.'),
        ('開発用のバインドマウント', 'ホストのディレクトリをコンテナにマウントし、手元でのコード変更が Node.js アプリに反映されるか確かめます。'),
        ('개발용 바인드 마운트', '호스트 디렉터리를 컨테이너에 연결해 로컬 소스 변경이 Node.js 앱에 반영되는지 확인합니다.'),
    ),
    '25-volume-backup': (
        ('Backing up and restoring a volume', 'Use a helper container to export volume data, move the archive to another server and restore the files.'),
        ('ボリュームのバックアップと復元', '一時的なコンテナからボリュームをアーカイブし、別のサーバーに転送して復元する手順を学びます。'),
        ('볼륨 백업과 복원', '임시 컨테이너로 볼륨을 백업하고 압축 파일을 다른 서버로 옮겨 데이터를 복원합니다.'),
    ),
    '26-network-types': (
        ('Network drivers and published ports', 'Compare bridge and host networking. Follow a request from a published port to a container service.'),
        ('ネットワークの種類とポート公開', 'ブリッジとホストのネットワークを比較し、公開ポートからコンテナ内のサービスへ向かう経路を調べます。'),
        ('네트워크 방식과 포트 공개', '브리지와 호스트 네트워크를 비교하고 요청이 공개 포트에서 컨테이너 서비스로 전달되는 경로를 살펴봅니다.'),
    ),
    '27-container-network': (
        ('Container names and service discovery', 'Connect containers on a user-defined network and use service names to avoid depending on fixed IP addresses.'),
        ('コンテナ名とサービスの検出', 'ユーザー定義ネットワークでコンテナを接続し、固定 IP アドレスに依存せず名前で通信する方法を試します。'),
        ('컨테이너 이름과 서비스 검색', '사용자 정의 네트워크로 컨테이너를 연결하고 고정 IP 주소 대신 이름으로 통신하는 방법을 실습합니다.'),
    ),
    '28-why-compose': (
        ('From docker run to Compose', 'Move a multi-container setup into a Compose file and compare the commands for starting and stopping the project.'),
        ('docker run から Compose へ', '複数コンテナの構成を Compose ファイルにまとめ、プロジェクトを起動・停止するコマンドを比較します。'),
        ('docker run에서 Compose로', '여러 컨테이너의 설정을 Compose 파일에 옮기고 프로젝트 시작과 종료 명령을 비교합니다.'),
    ),
    '29-yaml-syntax': (
        ('Reading Compose YAML', 'Compare JSON and YAML, then check indentation, lists, strings and Boolean values in a Compose file.'),
        ('Compose の YAML を読む', 'JSON と YAML を比較し、Compose ファイルの字下げ、リスト、文字列、真偽値の扱いを確認します。'),
        ('Compose YAML 읽기', 'JSON과 YAML을 비교하고 Compose 파일의 들여쓰기, 목록, 문자열과 불리언 값을 확인합니다.'),
    ),
    '30-compose-up-part1': (
        ('Run a web app and Redis with Compose', 'Define a web application and Redis in one Compose file. Start the services and check how they communicate.'),
        ('Compose で Web アプリと Redis を起動', 'Web アプリと Redis を一つの Compose ファイルに定義し、サービスを起動して通信を確認します。'),
        ('Compose로 웹 앱과 Redis 실행', '웹 앱과 Redis를 하나의 Compose 파일에 정의하고 두 서비스를 실행해 통신을 확인합니다.'),
    ),
    '31-compose-up-part2': (
        ('Adding a database to a Compose project', 'Extend the web and Redis project with a database. Check the network connections and service startup.'),
        ('Compose 構成にデータベースを追加', 'Web アプリと Redis の構成にデータベースを加え、サービス間のネットワークと起動状態を確認します。'),
        ('Compose 프로젝트에 데이터베이스 추가', '웹 앱과 Redis 구성에 데이터베이스를 추가하고 서비스 간 네트워크와 시작 상태를 확인합니다.'),
    ),
    '32-env-security': (
        ('Using .env with Compose', 'Trace how Compose expands variables and which settings reach the container. Check what belongs in .gitignore.'),
        ('Compose と .env の使い方', 'Compose が変数を展開する場所とコンテナに渡る値を確認し、バージョン管理から除外するファイルを判断します。'),
        ('Compose 환경 변수와 .env', 'Compose가 변수를 치환하는 위치와 컨테이너에 전달되는 설정을 구분하고 .gitignore를 점검합니다.'),
    ),
    '33-system-prune': (
        ('Investigating disk usage', 'Inspect disk use by images, containers and build cache before choosing which unused resources to remove.'),
        ('ディスク使用量の調査と整理', 'イメージ、コンテナ、ビルドキャッシュの使用量を調べ、不要なリソースを見分けてから削除する対象を選びます。'),
        ('디스크 사용량 점검과 정리', '이미지, 컨테이너와 빌드 캐시의 디스크 사용량을 확인하고 사용하지 않는 항목을 구분합니다.'),
    ),
    '34-production-root': (
        ('Running containers as a non-root user', 'Set the USER instruction in a Dockerfile, check the running identity and diagnose file permission failures.'),
        ('一般ユーザーでコンテナを実行する', 'Dockerfile で USER を設定し、実行中のユーザーとファイルのアクセス権を確認します。'),
        ('일반 사용자로 컨테이너 실행', 'Dockerfile의 USER 지시어로 실행 계정을 설정하고 실제 사용자와 파일 권한을 확인합니다.'),
    ),
    '35-cicd-concept': (
        ('Container delivery with CI/CD', 'Follow an image through build, automated tests and deployment. Identify the checks at each stage of a delivery pipeline.'),
        ('CI/CD でコンテナを配布する', 'イメージのビルド、自動テスト、デプロイの流れを追い、各段階で何を確認するか整理します。'),
        ('CI/CD로 컨테이너 배포', '이미지 빌드와 자동 테스트, 배포 과정을 따라가며 단계별로 확인할 항목을 정리합니다.'),
    ),
}


HTML_HEAD = re.compile(r'(<head\b[^>]*>)(.*?)(</head\s*>)', re.I | re.S)
# Avoid matching markup embedded in JS strings, comments, style sheets or SVG
# data URLs. Keep unrelated elements exactly as authored.
ELEMENT = re.compile(
    r'''<!--.*?-->|<(script|style|title)\b[^>]*>.*?</\1\s*>|'''
    r'''<(meta|link)\b(?:[^>"']|"[^"]*"|'[^']*')*>''', re.I | re.S)
ATTR = re.compile(r'''([:\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))''')
SOURCE_CLASSES = {'lesson-sources', 'src', 'reference', 'sources', 'article-sources'}
NOINDEX = {'none', 'noindex'}


def attrs(element):
    return {k.lower(): unescape(a or b or c) for k, a, b, c in ATTR.findall(element)}


def language(path):
    return next((key for key in BRANDS if path.name.endswith(f'.{key}.html')), 'zh')


def localized(path, lang):
    stem = path.name.removesuffix('.html')
    if language(path) != 'zh':
        stem = stem.removesuffix('.' + language(path))
    return path.with_name(stem + ('' if lang == 'zh' else '.' + lang) + '.html')


def url(path):
    return BASE + quote(path.as_posix())


def noindex(head):
    for tag in ELEMENT.finditer(head):
        if (tag[2] or '').lower() == 'meta':
            fields = attrs(tag[0])
            if fields.get('name', '').lower() == 'robots':
                if NOINDEX.intersection(re.split(r'[\s,]+', fields.get('content', '').lower())):
                    return True
    return False


def pages():
    paths = [ROOT / 'index.html', *ROOT.glob('index.*.html')]
    for folder in ['topics', 'read']:
        paths.extend((ROOT / folder).rglob('*.html'))
    for file in sorted(paths):
        path = file.relative_to(ROOT)
        if any(part.startswith(('.', '_')) for part in path.parts) or path.stem.split('.')[0] == '404':
            continue
        raw = file.read_text(encoding='utf-8')
        head = HTML_HEAD.search(raw)
        if not head:
            raise ValueError(f'{path}: missing head')
        if not noindex(head[2]):
            yield path, raw


def plain(raw):
    return ' '.join(unescape(re.sub(r'<[^>]+>', ' ', raw)).split())


class Headings(HTMLParser):
    """Use only real headings and links inside the article's source blocks."""

    def __init__(self, raw):
        super().__init__()
        self.headline = self.reviewed = self.course = ''
        self.links = set()
        self.heading_id = None
        self.parts = {}
        self.citations = defaultdict(list)
        self.section = self.heading = None
        self.sources = None
        self.label = []
        self.feed(raw)
        self.close()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == 'section':
            self.section = attr.get('id')
        if tag == 'a' and attr.get('href'):
            self.links.add(attr['href'])
            if 'course-back' in attr.get('class', '').split():
                self.course = attr['href']
        if tag == 'h1' or (tag == 'h2' and self.section) or (
                not self.section and attr.get('id') and tag in ('h2', 'h3', 'h4', 'summary')):
            self.heading, self.label = tag, []
            self.heading_id = self.section or attr.get('id')
        if tag == 'br' and self.heading:
            self.label.append(' ')
        if tag == 'time' and 'data-last-reviewed' in attr and not self.section:
            self.reviewed = date.fromisoformat(attr['datetime']).isoformat()
        if tag in ('p', 'aside', 'div', 'footer', 'nav', 'ul') and (
                SOURCE_CLASSES.intersection(attr.get('class', '').split())):
            self.sources = tag
        if self.sources and tag == 'a':
            link = attr.get('href', '')
            citations = self.citations[self.section]
            if link.startswith('https://') and link not in citations:
                citations.append(link)

    def handle_data(self, data):
        if self.heading:
            self.label.append(data)

    def handle_endtag(self, tag):
        if self.heading == tag:
            label = ' '.join(''.join(self.label).split())
            if tag == 'h1':
                self.headline = label
            elif self.heading_id and label:
                self.parts.setdefault(self.heading_id, label)
            self.heading = None
        if self.sources == tag:
            self.sources = None
        if tag == 'section':
            self.section = None


def extract_headings(path, body):
    headings = Headings(body)
    if path.parent == Path('read') and not headings.reviewed:
        # Only the date of this specific handout is relevant. Course pages
        # intentionally have multiple review dates and no inferred timestamp.
        dates = re.findall(r'<small>资料核对 (\d{4}-\d\d-\d\d)</small>', body)
        if len(dates) == 1:
            headings.reviewed = date.fromisoformat(dates[0]).isoformat()
    return headings


def editorial_copy(path, head, body, headline):
    lang = language(path)
    key = localized(path, 'zh').stem
    position = list(BRANDS).index(lang)
    if path.parent == Path('topics/docker') and key in DOCKER:
        if lang == 'zh':
            task = re.search(r'<p><b>本课任务</b>(.*?)</p>', body, re.S)
            check = re.search(r'<h2>怎样判断做对了</h2>\s*<p>(.*?)</p>', body, re.S)
            if not task or not check:
                raise ValueError(f'{path}: missing Docker lesson goal or check')
            outcome = plain(check[1])
            desc = plain(task[1]) + outcome.split('。')[0] + '。'
            if len(desc) < 26 and len(outcome) < 72:
                desc = plain(task[1]) + outcome
            title = headline
        else:
            title, desc = DOCKER[key][position - 1]
        return f'{title} · Docker {key[:2]}', desc
    if path == localized(Path('index.html'), lang) or (path.parent == Path('topics') and key in GUIDES):
        title, desc = GUIDES[key][position]
        return title if key == 'index' else f'{title} · {BRANDS[lang]}', desc
    # Preserve editorial metadata for new article families. Never use a generic
    # site-wide summary or silently derive a publish date from the build.
    title = re.search(r'<title\b[^>]*>(.*?)</title>', head, re.I | re.S)
    for match in ELEMENT.finditer(head):
        if (match[2] or '').lower() == 'meta':
            fields = attrs(match[0])
            if fields.get('name', '').lower() == 'description' and fields.get('content', '').strip():
                return (plain(title[1]) if title else headline), ' '.join(fields['content'].split())
    raise ValueError(f'{path}: add a short, page-specific meta description')


def structured_data(path, title, description, headings):
    loc, lang = url(path), language(path)
    home = url(localized(Path('index.html'), lang))
    page = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage' if loc == home else 'WebPage',
        '@id': loc,
        'url': loc,
        'name': title,
        'description': description,
        'inLanguage': lang,
    }
    if headings.reviewed:
        page['lastReviewed'] = headings.reviewed
    if loc == home:
        # Only describe actual, language-specific links in the HTML catalog.
        links = sorted({urljoin(loc, link) for link in headings.links
                        if link.startswith(('read/', 'topics/')) and link.endswith('.html')})
        if links:
            page['mainEntity'] = {
                '@type': 'ItemList', 'itemListOrder': 'https://schema.org/ItemListUnordered',
                'numberOfItems': len(links),
                'itemListElement': [{'@type': 'WebPage', 'url': link} for link in links],
            }
    else:
        page['breadcrumb'] = {
            '@type': 'BreadcrumbList',
            'itemListElement': [
                {'@type': 'ListItem', 'position': 1, 'name': BRANDS[lang], 'item': home},
                {'@type': 'ListItem', 'position': 2, 'name': headings.headline, 'item': loc},
            ],
        }
        article = page['mainEntity'] = {
            '@type': 'Article', 'headline': headings.headline, 'inLanguage': lang,
            'url': loc, 'mainEntityOfPage': {'@id': loc},
        }
        if headings.course:
            article['isBasedOn'] = urljoin(loc, headings.course)
        if headings.citations[None]:
            article['citation'] = headings.citations[None]
        if headings.parts:
            parts = article['hasPart'] = []
            for anchor, label in headings.parts.items():
                part = {'@type': 'WebPageElement', 'name': label, 'url': loc + '#' + quote(anchor)}
                if headings.citations[anchor]:
                    part['citation'] = headings.citations[anchor]
                parts.append(part)
    # An HTML reader recognizes a closing script tag even in a JSON string.
    return json.dumps(page, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


def clear_managed(match):
    full = match[0]
    tag = (match[1] or match[2] or '').lower()
    if tag == 'title' or (tag == 'script' and 'id="page-discovery"' in full.split('>', 1)[0]):
        return ''
    if tag in ('link', 'meta'):
        fields = attrs(full)
        name = (fields.get('name') or fields.get('property') or '').lower()
        if tag == 'meta' and (name == 'description' or name.startswith(('og:', 'twitter:'))):
            return ''
        rel = fields.get('rel', '').lower().split()
        if tag == 'link' and ('icon' in rel or 'canonical' in rel or ('alternate' in rel and 'hreflang' in fields)):
            return ''
    return full


def render(path, raw):
    lang = language(path)
    head = HTML_HEAD.search(raw)
    body = raw[head.end():]
    headings = extract_headings(path, body)
    if not headings.headline:
        raise ValueError(f'{path}: missing article h1')
    title, description = editorial_copy(path, head[2], body, headings.headline)
    page_url = url(path)
    links = {key: url(localized(path, key)) for key in BRANDS}
    links['x-default'] = links['zh']
    icon = '../' * (len(path.parts)-1) + 'assets/img/bookmark.svg'
    tags = [
        f'<link rel="icon" href="{icon}" type="image/svg+xml">',
        '<title>' + escape(title, quote=False) + '</title>',
        f'<meta name="description" content="{escape(description)}">',
        f'<link rel="canonical" href="{page_url}">',
        *(f'<link rel="alternate" hreflang="{key}" href="{link}">' for key, link in links.items()),
        f'<meta property="og:type" content="{"website" if path.parent == Path(".") else "article"}">',
        f'<meta property="og:title" content="{escape(title)}">',
        f'<meta property="og:description" content="{escape(description)}">',
        f'<meta property="og:url" content="{page_url}">',
        f'<meta property="og:locale" content="{OG_LANG[lang]}">',
        f'<meta property="og:site_name" content="{BRANDS[lang]}">',
    ]
    preview = Path(f'assets/img/social-preview-{lang}.png')
    if (ROOT / preview).is_file():
        with (ROOT / preview).open('rb') as source:
            png = source.read(24)
        if len(png) != 24 or png[:8] != b'\x89PNG\r\n\x1a\n' or png[12:16] != b'IHDR':
            raise ValueError(f'Expected a PNG preview: {preview}')
        width, height = struct.unpack('>II', png[16:24])
        tags += [
            f'<meta property="og:image" content="{url(preview)}">',
            '<meta property="og:image:type" content="image/png">',
            f'<meta property="og:image:width" content="{width}">',
            f'<meta property="og:image:height" content="{height}">',
            f'<meta property="og:image:alt" content="{BRANDS[lang]}">',
            '<meta name="twitter:card" content="summary_large_image">',
        ]
    else:
        tags.append('<meta name="twitter:card" content="summary">')
    tags.append('<script type="application/ld+json" id="page-discovery">'
                + structured_data(path, title, description, headings) + '</script>')
    # Keep the encoding declaration inside the first 1024 bytes. Insert after
    # viewport and before the (often very long) embedded stylesheet.
    remaining = ELEMENT.sub(clear_managed, head[2])
    inserts = [m.end() for m in ELEMENT.finditer(remaining) if (m[2] or '').lower() == 'meta'
               and ('charset' in attrs(m[0]) or attrs(m[0]).get('name', '').lower() == 'viewport')]
    if not inserts:
        raise ValueError(f'{path}: missing character encoding or viewport')
    where = inserts[-1]
    merged = remaining[:where] + '\n' + '\n'.join(tags) + '\n' + remaining[where:].lstrip()
    return raw[:head.start(2)] + merged + raw[head.end(2):]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Detect drift without writing files.')
    args = parser.parse_args()
    files = dict(pages())
    changed = {}
    for path, raw in files.items():
        missing = [str(localized(path, lang)) for lang in BRANDS if localized(path, lang) not in files]
        if missing:
            raise SystemExit(f'{path}: missing public translations {missing}')
        result = render(path, raw)
        if raw != result:
            changed[path] = result
    if args.check and changed:
        raise SystemExit('Run scripts/build-discovery.py to refresh: ' + ', '.join(map(str, changed)))
    for path, raw in changed.items():
        (ROOT / path).write_text(raw, encoding='utf-8')
    print(f'Discovery: {len(files)} public pages, {len(changed)} updated')


if __name__ == '__main__':
    main()
