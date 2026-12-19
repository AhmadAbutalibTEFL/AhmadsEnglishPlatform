#!/usr/bin/env python3
"""Validate a reviewed private EST paper manifest and stage an import, without connecting anywhere.

Do not commit the input or generated SQL. This tool never enables the feature or imports student data.
"""
import argparse
import collections
import json
import pathlib
import re
import sys

IDS = {'January': 'jan', 'March': 'mar', 'May': 'may'}
MODULE_COUNTS = {1: 35, 2: 25, 3: 25}
URL = re.compile(r'https://drive\.google\.com/file/d/[A-Za-z0-9_-]+/view\Z')
SKILLS = set(('central evidence literal inferences reasoning words function tone structure relevance concise diction transitions boundaries commas colons-dashes apostrophes pronoun-agreement verbs parallel').split())


def require(cond, msg):
    if not cond:
        raise ValueError(msg)


def validate(papers):
    require(isinstance(papers, list), 'expected a paper array')
    require(len(papers)==3 and {p['month'] for p in papers}==IDS.keys(), 'need exactly January, March and May')
    supplied_links=set()
    out=[]
    for p in papers:
        m=p['month']; version=p['version']
        require(type(version) is int and 0<version<100, f'{m}: invalid version')
        p_id=f'2026-{IDS[m]}-v{version}'
        for target in ('paper_link','key_link'):
            link=p[target]
            require(isinstance(link,str) and URL.fullmatch(link) and link not in supplied_links, f'{m}: invalid or repeated Drive link')
            supplied_links.add(link)
        ps=set(); qs=set(); used=set(); result={'id':p_id,'label':f'{m} 2026','paper_link':p['paper_link'],'key_link':p['key_link'],'passages':[], 'items':[]}
        for passage in p['passages']:
            mod,pn=passage['module'],passage['id']; key=(mod,pn)
            require(type(mod) is int and mod in MODULE_COUNTS and type(pn) is int and 1<=pn<=25 and key not in ps, f'{m}: passage {key} duplicated or invalid')
            ps.add(key)
            title,paragraphs=passage['title'],passage['paragraphs']
            require(isinstance(title,str) and title.strip() and isinstance(paragraphs,list) and paragraphs, f'{m}: missing passage {key}')
            for para in paragraphs:
                require(isinstance(para,list) and para and all(isinstance(t,str) or isinstance(t,dict) and set(t) in ({'u'},{'strong'}) and all(isinstance(v,str) for v in t.values()) for t in para), f'{m}: invalid paragraph in passage {key}')
            fig=passage.get('figure')
            if fig is not None:
                require(isinstance(fig,dict) and isinstance(fig.get('alt'),str) and fig['alt'] and isinstance(fig.get('src'),str) and bool(re.fullmatch(r'data:image/png;base64,[A-Za-z0-9+/=]+',fig['src'])) and len(fig['src'])<1_000_000, f'{m}: invalid figure in {key}')
            result['passages'].append(dict(module=mod,passage_id=pn,title=title,paragraphs=paragraphs,figure=fig))
        for q in p['items']:
            month,mod,n=q['id'].split(':'); mod,n=int(mod),int(n); key=(mod,n); tag=q['lesson']; choice=q['choices']; pid=q['passage_id']
            require(month==m and mod in MODULE_COUNTS and 1<=n<=MODULE_COUNTS[mod] and key not in qs, f'{m}: incorrect or duplicate question {key}')
            qs.add(key); used.add((mod,pid))
            require(type(pid) is int and (mod,pid) in ps, f'{m}: question {key} has no passage')
            require(isinstance(q['stem'],str) and bool(q['stem'].strip()) and q['key'] in ('A','B','C','D') and tag in SKILLS and set(choice)==set('ABCD') and all(isinstance(choice[k],str) and choice[k].strip() for k in 'ABCD'), f'{m}: incomplete question {key}')
            result['items'].append(dict(module=mod,passage_id=pid,number=n,stem=q['stem'],choices=[choice[k] for k in 'ABCD'],answer=q['key'],lesson=tag))
        require(len(qs)==85 and collections.Counter(mod for mod,n in qs)==MODULE_COUNTS and used==ps, f'{m}: incomplete modules or unlinked passage')
        out.append(result)
    return out


def make_sql(data):
    raw=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    tag='$est_private_payload$'
    require(tag not in raw and '$est_seed$' not in raw,'reserved string inside manifest')
    return f'''-- PRIVATE: carries copyrighted paper data and keys. Do not commit or share publicly.
-- Imports new version IDs only. Fails if the same version is present. Does not enable mocks or teacher activity.
BEGIN;
DO $est_seed$
DECLARE paper jsonb;
BEGIN
  FOR paper IN SELECT x FROM jsonb_array_elements({tag}{raw}{tag}::jsonb) t(x) LOOP
    INSERT INTO public.est_mock_papers (id,label,paper_link,key_link,ready)
    VALUES (paper->>'id',paper->>'label',paper->>'paper_link',paper->>'key_link',false);
    INSERT INTO public.est_mock_passages (paper_id,module,passage_id,title,paragraphs,figure)
    SELECT paper->>'id', r.* FROM jsonb_to_recordset(paper->'passages') AS r(module smallint,passage_id smallint,title text,paragraphs jsonb,figure jsonb);
    INSERT INTO public.est_mock_items (paper_id,module,passage_id,number,stem,choices,answer,lesson)
    SELECT paper->>'id', r.* FROM jsonb_to_recordset(paper->'items') AS r(module smallint,passage_id smallint,number smallint,stem text,choices jsonb,answer text,lesson text);
  END LOOP;
END
$est_seed$;
COMMIT;
'''


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest',type=pathlib.Path)
    parser.add_argument('--output',type=pathlib.Path,required=True,help='new private SQL file outside the repository')
    a=parser.parse_args()
    try:
        path=a.output.resolve()
        require(not any((parent/'.git').exists() for parent in path.parents),'output cannot be inside a git repository')
        data=validate(json.loads(a.manifest.read_text(encoding='utf-8')))
        import os
        fd=os.open(path,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
        with os.fdopen(fd,'w',encoding='utf-8') as f:f.write(make_sql(data))
    except (ValueError,KeyError,TypeError,OSError) as e:
        print(f'Import not staged: {e}',file=sys.stderr)
        return 2
    print('Staged three private papers: 255 questions. No database connection was made.')
    return 0

if __name__=='__main__':
    raise SystemExit(main())
