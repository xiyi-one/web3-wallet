import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TokenList } from './TokenList';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export function WalletTabs() {
  return (
    <Tabs defaultValue="tokens" className="flex size-full flex-col overflow-hidden">
      <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between bg-background px-4 py-2">
        <TabsList variant="line" className="flex w-auto gap-0">
          <TabsTrigger value="tokens" className="pl-0">Tokens</TabsTrigger>
          <TabsTrigger value="defi">DeFi</TabsTrigger>
          <TabsTrigger value="nfts">NFTs</TabsTrigger>
          <TabsTrigger value="approvals">Approvals</TabsTrigger>
        </TabsList>
        <Button variant="ghost" size="icon-sm" className="mr-0 pr-0">
          <Plus className="size-4" />
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide">
        <TabsContent value="tokens" className="mt-0 pt-2">
          <TokenList />
        </TabsContent>

        <TabsContent value="defi" className="mt-0 px-4 pt-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-sm text-muted-foreground">No DeFi positions yet</p>
          </div>
        </TabsContent>

        <TabsContent value="nfts" className="mt-0 px-4 pt-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-sm text-muted-foreground">No NFTs found</p>
          </div>
        </TabsContent>

        <TabsContent value="approvals" className="mt-0 px-4 pt-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-sm text-muted-foreground">No active approvals</p>
          </div>
        </TabsContent>
      </div>
    </Tabs>
  );
}
