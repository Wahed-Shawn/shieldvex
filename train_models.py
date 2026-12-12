import gzip, pathlib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
import joblib, torch
from torch import nn
from torch.utils.data import DataLoader, Dataset
from torchvision import transforms
from PIL import Image
import sys
sys.path.insert(0,'backend')
from model import DeepfakeCNN
root=pathlib.Path('.'); art=root/'artifacts'; art.mkdir(exist_ok=True)
# text
df=pd.read_csv(root/'dataset/text/phishing_texts.csv.gz')
print('text cols',df.columns.tolist(),len(df))
tcol=[c for c in df.columns if c.lower() in ('text','body','message')][0]
lcol=[c for c in df.columns if c.lower() in ('label','risk_label','target')][0]
pipe=Pipeline([('tfidf',TfidfVectorizer(ngram_range=(1,2),max_features=30000,sublinear_tf=True)),('clf',LogisticRegression(max_iter=1000))])
pipe.fit(df[tcol].astype(str),df[lcol].astype(int)); joblib.dump(pipe,art/'text_model.joblib'); print('text done')
# url char ngrams
udf=pd.read_csv(root/'dataset/urls/phishing_urls.csv')
print('url cols',udf.columns.tolist(),len(udf))
ucol=[c for c in udf.columns if 'url' in c.lower()][0]
ul=[c for c in udf.columns if 'label' in c.lower()][0]
upipe=Pipeline([('tfidf',TfidfVectorizer(analyzer='char_wb',ngram_range=(3,5),max_features=30000,sublinear_tf=True)),('clf',LogisticRegression(max_iter=1000))])
upipe.fit(udf[ucol].astype(str),udf[ul].astype(int)); joblib.dump(upipe,art/'url_model.joblib'); print('url done')
# image CNN
class DS(Dataset):
 def __init__(self):
  self.items=[(p,0) for p in sorted((root/'dataset/train/REAL').glob('*.jpg'))]+[(p,1) for p in sorted((root/'dataset/train/FAKE').glob('*.jpg'))]
  self.tf=transforms.Compose([transforms.Resize((32,32)),transforms.ToTensor(),transforms.Normalize((0.5,)*3,(0.5,)*3)])
 def __len__(self): return len(self.items)
 def __getitem__(self,i):
  p,y=self.items[i]; return self.tf(Image.open(p).convert('RGB')),y
ds=DS(); print('images',len(ds))
dl=DataLoader(ds,batch_size=64,shuffle=True)
net=DeepfakeCNN(); opt=torch.optim.Adam(net.parameters(),lr=1e-3); lossf=nn.CrossEntropyLoss()
for epoch in range(6):
 tot=correct=loss_sum=0
 for x,y in dl:
  opt.zero_grad(); out=net(x); loss=lossf(out,y); loss.backward(); opt.step()
  loss_sum+=loss.item()*len(y); correct+=(out.argmax(1)==y).sum().item(); tot+=len(y)
 print(f'epoch {epoch+1} loss {loss_sum/tot:.4f} train_acc {correct/tot:.3f}')
torch.save(net.state_dict(),art/'best_model.pth'); print('image done')
