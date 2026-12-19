"""Queue authorised Telegram artwork requests in the existing Codex chat."""
import datetime
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import uuid

THREAD = '01a23cab-395d-7d52-9d85-22ca776e7136'
ROOT = Path(__file__).resolve().parents[2]

def archive_selected_style(piece, details):
    selected=details.get('selected') or {}
    number=int(details.get('option',selected.get('n',0)))
    manifest=ROOT/'brands/dealdock/pieces'/piece/'generated-assets.json'
    if not manifest.exists() or number<1:
        return None
    assets=json.loads(manifest.read_text(encoding='utf-8'))
    prompts=assets.get('prompts') or []
    if number>len(prompts):
        return None
    prompt=prompts[number-1]
    library=ROOT/'brands/dealdock/brand/style-library'
    library.mkdir(parents=True,exist_ok=True)
    identifier=piece+'-option-'+str(number)+'-'+hashlib.sha256(prompt.encode()).hexdigest()[:8]
    record=library/(identifier+'.json')
    if record.exists():
        return str(record)
    reference=ROOT/'VIDEO/DealDock/_Content/1b Cover Picks'/piece/f'cover-{number:02}.png'
    snapshot=None
    if reference.is_file():
        snapshot=library/(identifier+'.png')
        shutil.copyfile(reference,snapshot)
    data={'id':identifier,'name':selected.get('style_name'),'source_piece':piece,'option':number,
          'saved_at':datetime.datetime.now().isoformat(timespec='seconds'),
          'status':'owner selected for source piece','original_prompt':prompt,
          'reference_image':str(snapshot) if snapshot else None,
          'prompt_history':(assets.get('prompt_history_by_option') or {}).get(str(number), [{'kind':'generate','prompt':prompt}]),
          'style_notes':selected.get('style_notes'),
          'reuse_policy':'only when the user explicitly requests this saved style; never automatically after a time interval',
          'current_constraints':['omit DealDock name and visible wordmarks','use built-in ImageGen','preserve style within its source carousel']}
    record.write_text(json.dumps(data,indent=2,ensure_ascii=False),encoding='utf-8')
    return str(record)

def enqueue(kind, piece, details, target_thread, runner=subprocess.run, executable_path=None):
    if target_thread != THREAD:
        raise ValueError('This bridge is authorised for the DealDock content chat only.')
    if not piece or Path(piece).name != piece or any(c in piece for c in '/\\'):
        raise ValueError('Invalid piece name.')
    executable = executable_path or shutil.which('codex')
    if not executable:
        raise RuntimeError('Codex CLI is unavailable. The selection remains saved for the next chat run.')
    queue = ROOT / 'brands/dealdock/plan/codex-imagegen-queue'
    queue.mkdir(parents=True, exist_ok=True)
    job_id = uuid.uuid4().hex
    job = {'id':job_id,'kind':kind,'piece':piece,'details':details,'target_thread_id':THREAD,
           'created_at':datetime.datetime.now().isoformat(timespec='seconds'),'status':'pending dispatch'}
    if kind=='cover pick':
        job['saved_style_record']=archive_selected_style(piece,details)
    path = queue / (job_id + '.json')
    path.write_text(json.dumps(job,indent=2),encoding='utf-8')
    prompt = (
        'The DealDock owner selected or requested artwork in the configured Telegram Review topic. '
        'Continue the work in this existing chat only. Read the saved request at ' + str(path) + '. '
        'This is a ' + kind + ' request for ' + piece + '. '
        'Use the built-in ImageGen tool to generate the actual artwork. Do not draw the post in HTML, '
        'CSS, SVG, canvas, Pillow or code, and do not switch to a paid image API or CLI fallback. '
        'Read the exact selected option, its original generated cover, the piece post.md and research; '
        'keep its approved style and hook. For a cover pick, build the full planned carousel now without '
        'asking for another design choice. Remove option numbers and Cover option labels from final '
        'postable artwork. Omit the name DealDock, all wordmarks and replacement branding from future '
        'artwork. For revisions, preserve old versions and apply the actual notes. For new '
        'cover choices, use four fresh distinct ImageGen directions, a single numbered preview board and '
        'buttons 1-4; the full-size options are one Telegram album. Group finished carousel slides '
        'in one ordered Telegram album and send the native approval/change review card. No ZIPs. '
        'Check text, claims, readability and consistent style; update the content sheet and source '
        'records. Owner approval for a style is not permission to publish on Instagram or Threads. '
        'Never press approval/publishing buttons yourself. If the request is already being built or '
        'delivered by this chat, do not duplicate it. Update the request status and record delivery '
        'receipts, or clearly report a real blocker. Save exact prompts and reference images for liked '
        'or selected styles in the style library. Saved favourites are dormant: reuse them for another '
        'post only on an explicit user request, never automatically after any time interval. Do not '
        'automatically include a favourite in new options. Keep the selected style within this carousel.'
    )
    command = [executable,'queue','--thread',THREAD,'--message',prompt,'--resume']
    try:
        if executable_path:
            # This is the official packaged local service, not remote control.
            runner([executable,'app-server','daemon','start'],cwd=str(ROOT),capture_output=True,
                   text=True,encoding='utf-8',timeout=45,
                   creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
        result = runner(command,cwd=str(ROOT),capture_output=True,text=True,encoding='utf-8',
                        timeout=40,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
    except subprocess.TimeoutExpired:
        job['status']='dispatch uncertain; check before retrying'
        path.write_text(json.dumps(job,indent=2),encoding='utf-8')
        raise RuntimeError('Codex queue response timed out. Request saved; check the chat before retrying.') from None
    if result.returncode:
        job['status']='dispatch failed; saved for scheduled run'
        path.write_text(json.dumps(job,indent=2),encoding='utf-8')
        raise RuntimeError('Codex did not accept the queued request. It is saved for the scheduled chat run.')
    output = ((result.stdout or '') + '\n' + (result.stderr or '')).lower()
    job['status']='queued'
    job['resume_warning']=any(s in output for s in ('failed to resume','resume failed','could not resume'))
    job['chat_busy']='active writer' in output
    path.write_text(json.dumps(job,indent=2),encoding='utf-8')
    return job
